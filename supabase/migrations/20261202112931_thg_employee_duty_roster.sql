-- Candidate only: dated duty roster. No recurring schedule, payroll or attendance deduction.
-- Routine scheduling is proposed as a CEO responsibility; Founder reads company-wide.
create table public.employee_duty_roster(
 id uuid primary key default gen_random_uuid(),
 employee_id uuid not null references public.employees(id),
 office_id uuid not null references public.offices(id),
 duty_date date not null,
 duty_kind text not null check(duty_kind in ('shift','weekly_off')),
 starts_at time without time zone,
 ends_at time without time zone,
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 unique(employee_id,duty_date),
 check((duty_kind='shift' and starts_at is not null and ends_at is not null and ends_at>starts_at and ends_at<time '24:00') or
       (duty_kind='weekly_off' and starts_at is null and ends_at is null))
);
create index employee_duty_roster_date on public.employee_duty_roster(duty_date,office_id);
alter table public.employee_duty_roster enable row level security;
revoke all on public.employee_duty_roster from public,anon,authenticated;
grant select on public.employee_duty_roster to authenticated;
grant insert(employee_id,office_id,duty_date,duty_kind,starts_at,ends_at) on public.employee_duty_roster to authenticated;
create policy roster_read on public.employee_duty_roster for select to authenticated using (
 exists(select from public.employees viewer where viewer.user_id=auth.uid()
 and viewer.role=private.management_role() and viewer.access_status='active'
 and viewer.employment_status in ('active','on_leave')
 and (viewer.role in ('founder','ceo') or viewer.id=employee_duty_roster.employee_id))
);
create policy roster_ceo_insert on public.employee_duty_roster for insert to authenticated with check (
 private.management_role()='ceo' and created_by=auth.uid()
 and duty_date between (now() at time zone 'Asia/Kolkata')::date and ((now() at time zone 'Asia/Kolkata')::date+90)
 and exists(select from public.employees viewer where viewer.user_id=auth.uid()
 and viewer.role='ceo' and viewer.access_status='active' and viewer.employment_status in ('active','on_leave'))
 and exists(select from public.offices o where o.id=employee_duty_roster.office_id and o.status='active')
 and exists(select from public.employees target where target.id=employee_duty_roster.employee_id
 and target.role='employee' and target.user_id is not null and target.access_status='active'
 and target.employment_status='active' and (
 target.office_id=employee_duty_roster.office_id or exists(
 select from public.office_assignments a where a.employee_id=target.id
 and a.office_id=employee_duty_roster.office_id and a.starts_on<=employee_duty_roster.duty_date
 and (a.ends_on is null or a.ends_on>=employee_duty_roster.duty_date))))
);
create trigger roster_audit after insert on public.employee_duty_roster
 for each row execute function private.audit_mgmt_row();
-- Read-only for everyone except CEO insert; existing entries cannot be overwritten/deleted.
-- Required before activation: RLS tests for AAL1, suspended users, wrong office,
-- duplicate dates, concurrent insertion, audit, signed-in page and retention.
-- Correction/cancellation and holiday/leave reconciliation need policy and tests.
-- No real roster rows, automatic attendance changes or paid-hour calculations.
