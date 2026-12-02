-- Candidate ONLY. Requires payroll policy, audit visibility, RLS and acceptance review.
-- CEO proposes a manual monthly amount. Founder independently approves and applies.
-- The resulting statement is not a payment, statutory payslip or employment entitlement.
insert into public.approval_policies(category,label,label_hi,requires_founder,executor,executor_roles)
values('payroll_statement','Monthly salary statement','मासिक वेतन विवरण',true,'record',array['founder']);

create table public.employee_salary_statements(
 id uuid primary key default gen_random_uuid(),
 approval_id uuid not null unique references public.approval_requests(id),
 employee_id uuid not null references public.employees(id),
 subject_user uuid not null references auth.users(id),
 salary_month date not null check(extract(day from salary_month)=1),
 basic_paise bigint not null check(basic_paise between 1 and 9999999999),
 allowances_paise bigint not null check(allowances_paise between 0 and 9999999999),
 incentives_paise bigint not null check(incentives_paise between 0 and 9999999999),
 deductions_paise bigint not null check(deductions_paise between 0 and 9999999999),
 gross_paise bigint generated always as (basic_paise+allowances_paise+incentives_paise) stored,
 net_paise bigint generated always as (basic_paise+allowances_paise+incentives_paise-deductions_paise) stored,
 published_at timestamptz not null default now(),
 check(deductions_paise<=basic_paise+allowances_paise+incentives_paise),
 unique(employee_id,salary_month)
);
alter table public.employee_salary_statements enable row level security;
revoke all on public.employee_salary_statements from public,anon,authenticated;
grant select on public.employee_salary_statements to authenticated;
create policy salary_statement_read on public.employee_salary_statements for select to authenticated using(
 exists(select from public.employees v where v.user_id=auth.uid() and v.role=private.management_role()
 and v.access_status='active' and v.employment_status in ('active','on_leave') and
 (v.role in ('founder','ceo') or (v.id=employee_salary_statements.employee_id and employee_salary_statements.subject_user=auth.uid())))
);
create function private.guard_salary_statement() returns trigger
language plpgsql security definer set search_path='' as $$
declare r text:=private.management_role(); e public.employees; m date; b bigint; a bigint; i bigint; d bigint; k text;
begin
 if new.category<>'payroll_statement' then return new; end if;
 if not exists(select from public.employees v where v.user_id=auth.uid() and v.role=r and v.access_status='active' and v.employment_status in ('active','on_leave'))
 then raise exception 'Active corporate identity required' using errcode='42501'; end if;
 if tg_op='UPDATE' then
  if new.payload is distinct from old.payload or new.resource_id is distinct from old.resource_id
  or new.requester_id is distinct from old.requester_id or new.requester_role is distinct from old.requester_role
  or new.title is distinct from old.title or new.reason is distinct from old.reason or new.resource_type is distinct from old.resource_type
  or new.amount_paise is not null or not new.requires_founder
  then raise exception 'Salary proposal immutable; withdraw and submit corrected request'; end if;
  if new.status<>'applied' or old.status='applied' then return new; end if;
  if r<>'founder' or new.applied_by is distinct from auth.uid() or new.requester_id=auth.uid()
   or old.status not in ('approved','failed') or not exists(select from public.approval_decisions x where x.request_id=new.id and x.actor_role='founder' and x.action='approve' and x.to_status='approved' and x.actor_id<>new.requester_id)
  then raise exception 'Independent Founder approval required' using errcode='42501'; end if;
 else
  if r<>'ceo' or new.requester_id is distinct from auth.uid() or new.requester_role<>'ceo'
   or new.status<>'pending_founder' or not new.requires_founder or new.amount_paise is not null
   or new.resource_type is distinct from 'employee' or new.risk<>'medium' or new.changes<>'[]'::jsonb
   or new.title<>'Monthly salary statement proposal' or new.reason<>'Manual salary statement proposal; no payment instruction.'
  then raise exception 'Invalid salary proposal' using errcode='42501'; end if;
 end if;
 select * into e from public.employees where id=new.resource_id and role='employee' and user_id is not null
  and access_status='active' and employment_status in ('active','on_leave');
 if not found then raise exception 'Employee identity unavailable'; end if;
 if jsonb_typeof(new.payload->'month') is distinct from 'string' or (new.payload->>'month') !~ '^[0-9]{4}-[0-9]{2}-01$'
  or new.payload-'month'-'basicPaise'-'allowancesPaise'-'incentivesPaise'-'deductionsPaise'-'subjectUser'<>'{}'::jsonb
  or new.payload->>'subjectUser' is distinct from e.user_id::text
 then raise exception 'Invalid payroll subject or month'; end if;
 m:=(new.payload->>'month')::date;
 if m>date_trunc('month',now() at time zone 'Asia/Kolkata')::date then raise exception 'Future salary month not allowed'; end if;
 foreach k in array array['basicPaise','allowancesPaise','incentivesPaise','deductionsPaise'] loop
  if jsonb_typeof(new.payload->k) is distinct from 'number' or (new.payload->>k) !~ '^[0-9]{1,10}$'
  then raise exception 'Invalid amount'; end if;
 end loop;
 b:=(new.payload->>'basicPaise')::bigint; a:=(new.payload->>'allowancesPaise')::bigint;
 i:=(new.payload->>'incentivesPaise')::bigint; d:=(new.payload->>'deductionsPaise')::bigint;
 if b<1 or d>b+a+i then raise exception 'Invalid salary arithmetic'; end if;
 if tg_op='UPDATE' then
  insert into public.employee_salary_statements(approval_id,employee_id,subject_user,salary_month,basic_paise,allowances_paise,incentives_paise,deductions_paise)
  values(new.id,e.id,e.user_id,m,b,a,i,d);
  new.execution_result:=jsonb_build_object('salaryStatementPublished',true,'month',m,'paymentMade',false);
 end if;
 return new;
end $$;
revoke all on function private.guard_salary_statement() from public,anon,authenticated;
create trigger guard_salary_statement before insert or update on public.approval_requests
for each row execute function private.guard_salary_statement();
-- Review central approval and audit visibility (including admin and audit RPCs) before enabling.
-- Generic notifications must not contain salary amounts, names or personal information.
-- One published statement per employee/month; cancellation/corrections, offboarding history,
-- statutory rules, official payslips, actual payment and accounting remain intentionally excluded.
