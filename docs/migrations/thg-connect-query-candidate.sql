-- Candidate only: apply and test on staging during consolidated integration.
-- Private directed query, not a company-wide chat or approval request.
create table public.thg_connect_queries (
 id uuid primary key default gen_random_uuid(),
 sender_id uuid not null references auth.users(id),
 recipient_id uuid not null references auth.users(id),
 sender_role text not null check(sender_role in ('employee','ceo','co_founder')),
 recipient_role text not null check(recipient_role in ('ceo','founder')),
 request_key uuid not null,
 subject text not null check(length(trim(subject)) between 3 and 120),
 body text not null check(length(trim(body)) between 3 and 2000),
 created_at timestamptz not null default now(),
 reply text check(reply is null or length(trim(reply)) between 3 and 2000),
 replied_at timestamptz,
 unique(sender_id,request_key),
 check(sender_id<>recipient_id),
 check((reply is null)=(replied_at is null))
);
create index thg_connect_recipient_created on public.thg_connect_queries(recipient_id,created_at desc);
create index thg_connect_sender_created on public.thg_connect_queries(sender_id,created_at desc);
alter table public.thg_connect_queries enable row level security;
revoke all on public.thg_connect_queries from public,anon,authenticated;
grant select on public.thg_connect_queries to authenticated;

-- Role and employment are checked from authoritative records, not editable JWT metadata.
create function private.thg_connect_active_role() returns text
language sql stable security definer set search_path='' as $$
 select e.role from public.employees e
 join public.management_members m on m.user_id=e.user_id and m.role=e.role
 where e.user_id=auth.uid() and e.access_status='active'
 and e.employment_status='active' and private.management_role()=e.role
$$;
revoke all on function private.thg_connect_active_role() from public,anon,authenticated;
grant execute on function private.thg_connect_active_role() to authenticated;

create policy thg_connect_participants on public.thg_connect_queries for select to authenticated
using ((sender_id=auth.uid() and sender_role=private.thg_connect_active_role())
    or (recipient_id=auth.uid() and recipient_role=private.thg_connect_active_role()));

-- Return only the minimal directory of eligible destination-role identities.
create function public.thg_connect_recipients() returns table(recipient_id uuid,display_name text,employee_code text)
language sql stable security definer set search_path='' as $recipients$
 select e.user_id,e.full_name,e.employee_id from public.employees e
 join public.management_members m on m.user_id=e.user_id and m.role=e.role
 where e.role=case private.thg_connect_active_role()
  when 'employee' then 'ceo' when 'ceo' then 'founder' when 'co_founder' then 'founder' else null end
 and e.user_id<>auth.uid() and e.access_status='active' and e.employment_status='active'
 order by e.full_name,e.employee_id
$recipients$;
revoke all on function public.thg_connect_recipients() from public,anon,authenticated;
grant execute on function public.thg_connect_recipients() to authenticated;

create function public.thg_connect_raise(p_subject text,p_body text,p_request_key uuid,p_recipient_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare r text:=private.thg_connect_active_role(); target_role text; target_id uuid; prior public.thg_connect_queries; qid uuid;
begin
 if r is null or r not in ('employee','ceo','co_founder') then raise exception 'Not permitted' using errcode='42501'; end if;
 if p_request_key is null or p_recipient_id is null or coalesce(length(trim(p_subject)),0) not between 3 and 120
 or coalesce(length(trim(p_body)),0) not between 3 and 2000 then raise exception 'Invalid query'; end if;
 select * into prior from public.thg_connect_queries where sender_id=auth.uid() and request_key=p_request_key;
 if found then
   if prior.sender_role=r and prior.recipient_id=p_recipient_id and prior.subject=trim(p_subject) and prior.body=trim(p_body) then return prior.id; end if;
   raise exception 'Request key already used';
 end if;
 target_role:=case when r='employee' then 'ceo' else 'founder' end;
 select e.user_id into target_id
 from public.employees e join public.management_members m on m.user_id=e.user_id and m.role=e.role
 where e.user_id=p_recipient_id and e.role=target_role
 and e.access_status='active' and e.employment_status='active'
 for share of e,m;
 if target_id is null or target_id=auth.uid() then raise exception 'Recipient unavailable' using errcode='42501'; end if;
 insert into public.thg_connect_queries(sender_id,recipient_id,sender_role,recipient_role,request_key,subject,body)
 values(auth.uid(),target_id,r,target_role,p_request_key,trim(p_subject),trim(p_body))
 on conflict(sender_id,request_key) do nothing returning id into qid;
 if qid is null then
   select * into prior from public.thg_connect_queries where sender_id=auth.uid() and request_key=p_request_key;
   if prior.sender_role=r and prior.recipient_id=p_recipient_id and prior.subject=trim(p_subject) and prior.body=trim(p_body) then return prior.id; end if;
   raise exception 'Request key already used';
 end if;
 perform private.notify(target_id,'New internal query','Open THG Connect to view your query.',case when target_role='ceo' then '/ceo/connect' else '/founder/connect' end);
 perform private.audit_event('connect_query_raised','thg_connect_queries',qid::text,null,jsonb_build_object('senderRole',r,'recipientRole',target_role));
 return qid;
end $$;

create function public.thg_connect_reply(p_id uuid,p_reply text) returns void
language plpgsql security definer set search_path='' as $$
declare q public.thg_connect_queries; r text:=private.thg_connect_active_role();
begin
 if r is null or coalesce(length(trim(p_reply)),0) not between 3 and 2000 then raise exception 'Not permitted or invalid reply'; end if;
 select * into q from public.thg_connect_queries where id=p_id and recipient_id=auth.uid() and recipient_role=r for update;
 if not found then raise exception 'Not permitted' using errcode='42501'; end if;
 if q.reply is not null then
   if q.reply=trim(p_reply) then return; end if;
   raise exception 'Query already answered';
 end if;
 update public.thg_connect_queries set reply=trim(p_reply),replied_at=now() where id=q.id;
 perform private.notify(q.sender_id,'Internal query answered','Open your workspace to view the response.',case q.sender_role when 'employee' then '/employee' when 'ceo' then '/ceo/connect' else '/co-founder/connect' end);
 perform private.audit_event('connect_query_replied','thg_connect_queries',q.id::text,null,jsonb_build_object('recipientRole',r));
end $$;
revoke all on function public.thg_connect_raise(text,text,uuid,uuid),public.thg_connect_reply(uuid,text) from public,anon,authenticated;
grant execute on function public.thg_connect_raise(text,text,uuid,uuid),public.thg_connect_reply(uuid,text) to authenticated;

-- Before applying: verify no prior signature exists in staging; no automatic selection or broadcast.
-- Test arbitrary recipient IDs, role mismatch, suspended identities, cross-participant access,
-- exact request replay vs changed recipient/payload, concurrent sends/replies and generic notifications.
