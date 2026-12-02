-- CANDIDATE, NOT APPLIED. Employee leave only; no paid/unpaid classification, balance or payroll calculation.
-- Before staging application, compare the live allowed_actions function to the source below.
-- Proposed scope: date-only requests, max 90 calendar days; revision means withdraw and file corrected request.
insert into public.approval_policies(category,label,label_hi,requires_founder,executor,executor_roles)
values('leave','Employee leave','कर्मचारी अवकाश',false,'record','{}'::text[]);

-- Auxiliary reservation index, not a second leave source of truth.
-- Unique employee/day slots enforce overlap protection even for concurrent requests.
create table private.leave_request_days(
 employee_id uuid not null references public.employees(id),
 leave_day date not null,
 request_id uuid not null references public.approval_requests(id),
 primary key(employee_id,leave_day)
);
create index leave_request_days_request on private.leave_request_days(request_id);
alter table private.leave_request_days enable row level security;
revoke all on private.leave_request_days from public,anon,authenticated;

create function private.guard_leave_request() returns trigger
language plpgsql security definer set search_path='' as $$
declare e public.employees; start_day date; end_day date; actor_role text;
begin
 if new.category<>'leave' then return new; end if;
 actor_role:=private.management_role();
 if actor_role is null or not exists(select from public.employees emp where emp.user_id=auth.uid() and emp.role=actor_role and emp.access_status='active' and emp.employment_status in ('active','on_leave')) then raise exception 'Active reviewer or requester required' using errcode='42501'; end if;
 if tg_op='INSERT' then
   if actor_role is distinct from 'employee' or new.requester_id is distinct from auth.uid()
     or new.requester_role<>'employee' or new.status<>'pending_ceo'
     or new.resource_type is distinct from 'employee' or new.amount_paise is not null
     or new.requires_founder or new.risk<>'low' or new.changes<>'[]'::jsonb or length(trim(new.reason)) not between 10 and 300
   then raise exception 'Invalid leave request' using errcode='42501'; end if;
   select * into e from public.employees where id=new.resource_id and user_id=auth.uid()
     and role='employee' and access_status='active' and employment_status in ('active','on_leave');
   if not found then raise exception 'Active employee required' using errcode='42501'; end if;
   if jsonb_typeof(new.payload->'startDate') is distinct from 'string'
     or jsonb_typeof(new.payload->'endDate') is distinct from 'string'
     or (new.payload->>'startDate') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     or (new.payload->>'endDate') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     or new.payload - 'startDate' - 'endDate' <> '{}'::jsonb
   then raise exception 'Invalid leave dates'; end if;
   start_day:=(new.payload->>'startDate')::date;
   end_day:=(new.payload->>'endDate')::date;
   if start_day<(now() at time zone 'Asia/Kolkata')::date or end_day<start_day or end_day-start_day>89
   then raise exception 'Invalid leave date range'; end if;
   if new.title is distinct from ('Leave: '||to_char(start_day,'YYYY-MM-DD')||' to '||to_char(end_day,'YYYY-MM-DD'))
   then raise exception 'Leave title must match dates'; end if;
   insert into private.leave_request_days(employee_id,leave_day,request_id)
     select e.id,start_day+i,new.id from generate_series(0,end_day-start_day) i;
 else
   if new.payload is distinct from old.payload or new.resource_id is distinct from old.resource_id
     or new.requester_id is distinct from old.requester_id or new.requester_role is distinct from old.requester_role
     or new.resource_type is distinct from old.resource_type or new.title is distinct from old.title
     or new.reason is distinct from old.reason or new.amount_paise is not null or new.requires_founder
   then raise exception 'Leave request is immutable; withdraw and submit again'; end if;
   if new.status is distinct from old.status then
     if actor_role='employee' and auth.uid()=old.requester_id and old.status in ('pending_ceo','pending_founder','revision_required') and new.status='withdrawn' then null;
     elsif actor_role='ceo' and old.status='pending_ceo' and new.status in ('approved','rejected','revision_required','pending_founder') then null;
     elsif actor_role='founder' and old.status='pending_founder' and new.status in ('approved','rejected','revision_required') then null;
     else raise exception 'Leave transition not permitted' using errcode='42501'; end if;
     if new.status in ('approved','pending_founder') and not exists(
       select from public.employees emp where emp.id=new.resource_id and emp.user_id=new.requester_id
       and emp.role='employee' and emp.access_status='active' and emp.employment_status in ('active','on_leave')
     ) then raise exception 'Employee access inactive' using errcode='42501'; end if;
     if new.status in ('rejected','withdrawn') then delete from private.leave_request_days where request_id=new.id; end if;
   end if;
 end if;
 return new;
end $$;
revoke all on function private.guard_leave_request() from public,anon,authenticated;
create trigger guard_leave_request after insert or update on public.approval_requests
for each row execute function private.guard_leave_request();

create or replace function private.approval_allowed_actions(r public.approval_requests, p_uid uuid, p_role text) returns text[]
language plpgsql stable security definer set search_path = '' as $$
declare acts text[] := '{}'; own boolean := r.requester_id = p_uid; execs text[];
begin
  -- Leave approval itself is the recorded decision; never run a generic executor.
  if r.category='leave' then
    if own then
      if r.status in ('pending_ceo','pending_founder','revision_required') then return array['withdraw']; end if;
      return '{}';
    end if;
    if r.status='pending_ceo' and p_role='ceo' then return array['approve','request_revision','reject','escalate']; end if;
    if r.status='pending_founder' and p_role='founder' then return array['approve','request_revision','reject']; end if;
    return '{}';
  end if;
  if own then
    if r.status in ('pending_ceo', 'pending_founder', 'revision_required') then acts := array_append(acts, 'withdraw'::text); end if;
    if r.status = 'revision_required' then acts := array_append(acts, 'resubmit'::text); end if;
  else
    -- Independent review only: a requester never decides their own request.
    if r.status = 'pending_ceo' and p_role in ('ceo', 'founder') then
      acts := acts || array['approve', 'request_revision', 'reject']::text[];
      if p_role = 'ceo' and not r.requires_founder and r.requester_role <> 'founder' then acts := array_append(acts, 'escalate'::text); end if;
    elsif r.status = 'pending_founder' and p_role = 'founder' then
      acts := acts || array['approve', 'request_revision', 'reject']::text[];
    end if;
  end if;
  if r.status in ('approved', 'failed') then
    select executor_roles into execs from public.approval_policies where category = r.category;
    if p_role = any(execs) then acts := array_append(acts, 'apply'::text); end if;
  end if;
  return acts;
end $$;

-- Required acceptance: compare live helper, validate AAL2 and current reviewer identity, date validity,
-- same-day overlap/concurrent requests, direct generic RPC bypass, self-approval, CEO-first routing,
-- Founder escalation, requester-only withdrawal, unauthorized access, idempotency, notification links.
-- Approved leave cancellation, holiday calendars, CEO/Co-Founder leave, paid leave and payroll remain separate decisions.
