-- Authenticated Founder-only verification; never a public employee directory.
create function public.digital_id_verify_internal(p_approval_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare i private.digital_id_issuances; e public.employees; state text;
begin
 if private.management_role() is distinct from 'founder' then
   raise exception 'Founder verification required' using errcode='42501';
 end if;
 select * into i from private.digital_id_issuances where approval_id=p_approval_id;
 if not found then return jsonb_build_object('status','not_found'); end if;
 select * into e from public.employees where id=i.employee_id and user_id=i.subject_user;
 state := case
   when i.revoked_at is not null then 'revoked'
   when i.invalidated_at is not null or e.id is null or e.access_status<>'active'
     or e.employment_status not in ('active','on_leave')
     or i.identity_snapshot is distinct from private.digital_id_snapshot(e)
     or not exists(select from public.management_members m where m.user_id=i.subject_user and m.role=e.role)
     then 'invalidated'
   else 'valid' end;
 return jsonb_build_object('status',state,'issuedAt',i.issued_at,
   'identity',case when state='valid' then i.identity_snapshot else null end);
end $$;
revoke all on function public.digital_id_verify_internal(uuid) from public,anon,authenticated;
grant execute on function public.digital_id_verify_internal(uuid) to authenticated;
