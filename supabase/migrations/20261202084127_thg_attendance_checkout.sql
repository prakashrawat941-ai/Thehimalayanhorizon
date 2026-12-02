-- Extend existing attendance records; do not create a second check-in table.
create unique index management_attendance_checkout_once on public.management_events(work_id) where action='attendance_checkout';

create function private.attendance_active_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.kind='attendance' then
   if private.management_role() is distinct from 'employee' or new.owner_id is distinct from auth.uid()
     or not exists(select from public.employees e where e.user_id=auth.uid() and e.role='employee'
       and e.access_status='active' and e.employment_status='active')
   then raise exception 'Active employee and MFA required' using errcode='42501'; end if;
 end if;
 return new;
end $$;
revoke all on function private.attendance_active_employee() from public,anon,authenticated;
create trigger attendance_active_employee before insert on public.management_work
for each row execute function private.attendance_active_employee();

create function public.attendance_checkout() returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare w public.management_work; checked timestamptz;
begin
 if private.management_role() is distinct from 'employee'
   or not exists(select from public.employees e where e.user_id=auth.uid() and e.role='employee'
       and e.access_status='active' and e.employment_status='active')
 then raise exception 'Active employee and MFA required' using errcode='42501'; end if;
 select * into w from public.management_work
 where owner_id=auth.uid() and kind='attendance' and work_day=(now() at time zone 'Asia/Kolkata')::date
 for update;
 if not found then raise exception 'Check-in required today'; end if;
 select happened_at into checked from public.management_events where work_id=w.id and action='attendance_checkout';
 if found then return checked; end if;
 insert into public.management_events(work_id,actor,action) values(w.id,auth.uid(),'attendance_checkout')
 returning happened_at into checked;
 perform private.audit_event('attendance_checkout','management_work',w.id::text,null,jsonb_build_object('checkedOutAt',checked));
 return checked;
end $$;
revoke all on function public.attendance_checkout() from public,anon,authenticated;
grant execute on function public.attendance_checkout() to authenticated;
