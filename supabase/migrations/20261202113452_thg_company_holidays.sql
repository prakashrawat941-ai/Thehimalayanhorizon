-- Candidate only. Apply on staging after review and rollback-only tests.
-- Calendar publication uses the existing approval engine; no automatic public holiday import.
insert into public.approval_policies(category,label,label_hi,requires_founder,executor,executor_roles)
values('holiday','Company holiday publication','कंपनी अवकाश प्रकाशन',true,'record',array['founder']);

create table public.company_holidays(
 id uuid primary key default gen_random_uuid(),
 approval_id uuid not null unique references public.approval_requests(id),
 holiday_date date not null,
 name text not null check(length(trim(name)) between 3 and 120),
 office_id uuid references public.offices(id),
 published_at timestamptz not null default now()
);
create unique index company_holiday_all_unique on public.company_holidays(holiday_date) where office_id is null;
create unique index company_holiday_office_unique on public.company_holidays(holiday_date,office_id) where office_id is not null;
alter table public.company_holidays enable row level security;
revoke all on public.company_holidays from public,anon,authenticated;
grant select on public.company_holidays to authenticated;
-- All-company entries for active corporate identities; office-specific entries for
-- Founder/CEO or the viewer's primary office/current dated assignment.
create policy company_holidays_read on public.company_holidays for select to authenticated using (
 private.management_role() is not null and exists (
 select 1 from public.employees e where e.user_id=auth.uid()
 and e.role=private.management_role() and e.access_status='active'
 and e.employment_status in ('active','on_leave')
 and (company_holidays.office_id is null or e.role in ('founder','ceo')
 or e.office_id=company_holidays.office_id
 or exists(select 1 from public.office_assignments a where a.employee_id=e.id
 and a.office_id=company_holidays.office_id and a.starts_on<=company_holidays.holiday_date
 and (a.ends_on is null or a.ends_on>=company_holidays.holiday_date)))
 )
);
create function private.guard_holiday_approval() returns trigger
language plpgsql security definer set search_path='' as $$
declare r text:=private.management_role(); d date; title_text text; office uuid;
begin
 if new.category<>'holiday' then return new; end if;
 if r is null or not exists(select from public.employees e where e.user_id=auth.uid()
 and e.role=r and e.access_status='active' and e.employment_status in ('active','on_leave'))
 then raise exception 'Active corporate identity required' using errcode='42501'; end if;
 if tg_op='INSERT' then
   if r<>'ceo' or new.requester_id is distinct from auth.uid() or new.requester_role<>'ceo'
   or new.status<>'pending_founder' or not new.requires_founder or new.amount_paise is not null
   or new.resource_type is distinct from 'holiday' or new.resource_id is not null or new.risk<>'low'
   or new.changes<>'[]'::jsonb then raise exception 'Invalid holiday request' using errcode='42501'; end if;
   if jsonb_typeof(new.payload->'date') is distinct from 'string'
   or (new.payload->>'date') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
   or jsonb_typeof(new.payload->'name') is distinct from 'string'
   or new.payload-'date'-'name'-'officeId'<>'{}'::jsonb
   or not (new.payload ? 'officeId')
   then raise exception 'Invalid holiday details'; end if;
   d:=(new.payload->>'date')::date;
   title_text:=trim(new.payload->>'name');
   if d<(now() at time zone 'Asia/Kolkata')::date or length(title_text) not between 3 and 120
   or new.title is distinct from ('Holiday: '||title_text||' — '||to_char(d,'YYYY-MM-DD'))
   then raise exception 'Invalid holiday name or date'; end if;
   if new.payload->>'officeId' is not null then
     office:=(new.payload->>'officeId')::uuid;
     if not exists(select from public.offices where id=office and status='active') then raise exception 'Office unavailable'; end if;
   end if;
 else
   if new.payload is distinct from old.payload or new.title is distinct from old.title
   or new.reason is distinct from old.reason or new.resource_type is distinct from old.resource_type
   or new.resource_id is distinct from old.resource_id or new.requester_id is distinct from old.requester_id
   or new.requester_role is distinct from old.requester_role or new.amount_paise is not null or not new.requires_founder
   then raise exception 'Holiday request details are immutable; withdraw and submit a corrected request'; end if;
   if new.status='applied' and old.status<>'applied' then
     if r<>'founder' or new.applied_by is distinct from auth.uid()
     or old.status not in ('approved','failed') or new.requester_id=auth.uid()
     or not exists(select from public.approval_decisions x where x.request_id=new.id
        and x.actor_role='founder' and x.action='approve' and x.to_status='approved' and x.actor_id<>new.requester_id)
     then raise exception 'Independent Founder approval required' using errcode='42501'; end if;
     d:=(new.payload->>'date')::date; office:=(new.payload->>'officeId')::uuid;
     if d<(now() at time zone 'Asia/Kolkata')::date
     or (office is not null and not exists(select from public.offices where id=office and status='active'))
     then raise exception 'Holiday date or office no longer eligible'; end if;
     insert into public.company_holidays(approval_id,holiday_date,name,office_id)
       values(new.id,d,trim(new.payload->>'name'),office);
     new.execution_result:=jsonb_build_object('holidayPublished',true,'date',d,'officeId',office);
   end if;
 end if;
 return new;
end $$;
revoke all on function private.guard_holiday_approval() from public,anon,authenticated;
create trigger guard_holiday_approval before insert or update on public.approval_requests
for each row execute function private.guard_holiday_approval();
-- Publication uses the approval engine's existing audit record. Test transaction rollback,
-- duplicates, direct RPC bypass, disabled/inactive identities, per-office RLS and stale dates.
-- No holiday cancellation, work schedules or salary adjustment yet. No seed data.
