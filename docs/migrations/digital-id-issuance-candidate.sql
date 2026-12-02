-- Candidate: Digital ID issuance using the existing central approval engine.
-- Staging verification required. No public verification endpoint or bearer token.
insert into public.approval_policies(category,label,label_hi,requires_founder,executor,executor_roles)
values ('digital_id','Digital employee ID','डिजिटल कर्मचारी आईडी',true,'record',array['founder']::text[]);

create table private.digital_id_issuances (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id),
  approval_id uuid not null unique references public.approval_requests(id),
  subject_user uuid not null references auth.users(id),
  identity_snapshot jsonb not null,
  issued_by uuid not null references auth.users(id),
  issued_at timestamptz not null default now(),
  invalidated_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id),
  revoke_reason text,
  check ((revoked_at is null and revoked_by is null and revoke_reason is null) or
         (revoked_at is not null and revoked_by is not null and length(trim(revoke_reason)) between 3 and 500))
);
create unique index digital_id_one_unrevoked on private.digital_id_issuances(employee_id) where revoked_at is null and invalidated_at is null;
alter table private.digital_id_issuances enable row level security;
revoke all on private.digital_id_issuances from public,anon,authenticated;

create function private.digital_id_snapshot(e public.employees) returns jsonb
language sql stable set search_path = '' as $$
select jsonb_build_object('employeeId',e.employee_id,'fullName',e.full_name,'designation',e.designation,'office',e.office_label,'role',e.role)
$$;
revoke all on function private.digital_id_snapshot(public.employees) from public,anon,authenticated;

-- Validate even direct calls to the generic approval submission RPC. Bind subject to verified caller.
create function private.digital_id_validate_request() returns trigger
language plpgsql security definer set search_path = '' as $$
declare e public.employees;
begin
 if new.category <> 'digital_id' then return new; end if;
 if private.management_role() is null or private.management_role() = 'founder'
 or new.requester_id is distinct from auth.uid() or new.resource_type is distinct from 'employee'
 or new.requires_founder is distinct from true or new.amount_paise is not null
 then raise exception 'Digital ID request not permitted' using errcode='42501'; end if;
 select * into e from public.employees where id=new.resource_id and user_id=auth.uid()
   and access_status='active' and employment_status in ('active','on_leave') and role=private.management_role()
   for update;
 if not found then raise exception 'Active employee identity required' using errcode='42501'; end if;
 if new.payload is distinct from private.digital_id_snapshot(e) then raise exception 'Identity changed; refresh before applying'; end if;
 if exists(select from private.digital_id_issuances where employee_id=e.id and revoked_at is null and invalidated_at is null)
 or exists(select from public.approval_requests where category='digital_id' and resource_id=e.id
   and status in ('pending_ceo','pending_founder','approved','applying','revision_required','failed'))
 then raise exception 'Existing Digital ID request or card'; end if;
 return new;
end $$;
create trigger digital_id_validate_request before insert on public.approval_requests
for each row execute function private.digital_id_validate_request();

-- Apply only through the existing Founder executor; an approved request alone is never a card.
create function private.digital_id_issue_on_apply() returns trigger
language plpgsql security definer set search_path = '' as $$
declare e public.employees; issued private.digital_id_issuances;
begin
 if new.category <> 'digital_id' or new.status <> 'applied' or old.status='applied' then return new; end if;
 if private.management_role() is distinct from 'founder' or new.applied_by is distinct from auth.uid()
 or new.requester_id=auth.uid() or new.requires_founder is distinct from true
 or not exists(select from public.approval_decisions d where d.request_id=new.id and d.actor_role='founder'
    and d.action='approve' and d.to_status='approved' and d.actor_id<>new.requester_id)
 then raise exception 'Independent Founder approval required' using errcode='42501'; end if;
 select * into e from public.employees where id=new.resource_id and user_id=new.requester_id
 and access_status='active' and employment_status in ('active','on_leave') for update;
 if not found then raise exception 'Employee identity inactive'; end if;
 if not exists(select from public.management_members m where m.user_id=e.user_id and m.role=e.role)
 or new.payload is distinct from private.digital_id_snapshot(e) then raise exception 'Employee identity changed'; end if;
 insert into private.digital_id_issuances(employee_id,approval_id,subject_user,identity_snapshot,issued_by)
 values(e.id,new.id,e.user_id,private.digital_id_snapshot(e),auth.uid()) returning * into issued;
 perform private.audit_event('digital_id_issued','digital_id_issuances',issued.id::text,null,to_jsonb(issued));
 new.execution_result := jsonb_build_object('digitalIdIssued',true,'issuanceId',issued.id);
 return new;
end $$;
create trigger digital_id_issue_on_apply before update of status on public.approval_requests
for each row execute function private.digital_id_issue_on_apply();

-- No client-supplied employee ID, subject, role, or snapshot.
create function public.digital_id_apply(p_idempotency_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e public.employees; r text:=private.require_member();
begin
 if r='founder' then raise exception 'Founder self-issuance is unavailable' using errcode='42501'; end if;
 select * into e from public.employees where user_id=auth.uid() and role=r
 and access_status='active' and employment_status in ('active','on_leave');
 if not found then raise exception 'Active employee identity required' using errcode='42501'; end if;
 return public.approval_submit('digital_id','Digital employee ID','Request official corporate identity card','medium',
 null,'employee',e.id,private.digital_id_snapshot(e),'[]'::jsonb,p_idempotency_key);
end $$;

-- Read own issuance only; effective status fails closed if employment or identity changed.
create function public.my_digital_id() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare e public.employees; i private.digital_id_issuances; a public.approval_requests; r text:=private.require_member();
begin
 select * into e from public.employees where user_id=auth.uid() and role=r;
 if not found then return jsonb_build_object('status','unavailable'); end if;
 select * into a from public.approval_requests where category='digital_id' and resource_id=e.id
 and requester_id=auth.uid() order by submitted_at desc,id desc limit 1;
 select * into i from private.digital_id_issuances where employee_id=e.id and subject_user=auth.uid()
 order by issued_at desc,id desc limit 1;
 if e.access_status<>'active' or e.employment_status not in ('active','on_leave') then return jsonb_build_object('status','unavailable'); end if;
 if i.id is not null and i.revoked_at is null and i.invalidated_at is null then
   if i.identity_snapshot is distinct from private.digital_id_snapshot(e) then return jsonb_build_object('status','invalidated'); end if;
   return jsonb_build_object('status','issued','issuedAt',i.issued_at,'approvalId',(select public_id from public.approval_requests where id=i.approval_id));
 end if;
 if a.id is not null and (i.id is null or a.id<>i.approval_id) then return jsonb_build_object('status',a.status,'approvalId',a.public_id); end if;
 if i.id is not null then return jsonb_build_object('status',case when i.revoked_at is not null then 'revoked' else 'invalidated' end); end if;
 return jsonb_build_object('status','not_requested');
end $$;

create function public.digital_id_revoke(p_approval_id uuid,p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare before_row private.digital_id_issuances; after_row private.digital_id_issuances;
begin
 if private.management_role() is distinct from 'founder' then raise exception 'Founder verification required' using errcode='42501'; end if;
 if coalesce(length(trim(p_reason)),0) not between 3 and 500 then raise exception 'Valid reason required'; end if;
 select * into before_row from private.digital_id_issuances where approval_id=p_approval_id for update;
 if not found then raise exception 'Issued card not found'; end if;
 if before_row.revoked_at is not null then return; end if;
 update private.digital_id_issuances set revoked_at=now(),revoked_by=auth.uid(),revoke_reason=trim(p_reason)
 where id=before_row.id returning * into after_row;
 perform private.audit_event('digital_id_revoked','digital_id_issuances',before_row.id::text,to_jsonb(before_row),to_jsonb(after_row));
end $$;
revoke all on function private.digital_id_validate_request(),private.digital_id_issue_on_apply() from public,anon,authenticated;
revoke all on function public.digital_id_apply(text),public.my_digital_id(),public.digital_id_revoke(uuid,text) from public,anon,authenticated;
grant execute on function public.digital_id_apply(text),public.my_digital_id(),public.digital_id_revoke(uuid,text) to authenticated;

-- Invalidation is permanent; restoring access or reverting an identity edit cannot revive a card.
create function private.digital_id_invalidate_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
declare i private.digital_id_issuances;
begin
 if new.user_id is distinct from old.user_id or new.access_status <> 'active'
 or new.employment_status not in ('active','on_leave')
 or private.digital_id_snapshot(new) is distinct from private.digital_id_snapshot(old) then
   for i in update private.digital_id_issuances set invalidated_at=now()
     where employee_id=new.id and invalidated_at is null and revoked_at is null returning *
   loop
     perform private.audit_event('digital_id_invalidated','digital_id_issuances',i.id::text,null,
       jsonb_build_object('employeeId',i.employee_id,'invalidatedAt',i.invalidated_at));
   end loop;
 end if;
 return new;
end $$;
revoke all on function private.digital_id_invalidate_employee() from public,anon,authenticated;
create trigger digital_id_invalidate_employee after update on public.employees
for each row execute function private.digital_id_invalidate_employee();
