-- Candidate only: staging concurrency, permission, capacity and retention tests required.
-- One fixed window, service-only invoker. Counts attempts BEFORE identity lookup.
-- Proposed conservative limits; tune using staging traffic. IP/perimeter throttling remains required.
create table public.employee_login_rate_windows (
 bucket text not null check(bucket='global' or bucket ~ '^id:[0-9a-f]{64}$'),
 window_start timestamptz not null,
 attempts integer not null check(attempts between 1 and 301),
 primary key(bucket,window_start)
);
alter table public.employee_login_rate_windows enable row level security;
revoke all on public.employee_login_rate_windows from public,anon,authenticated;
grant select,insert,update,delete on public.employee_login_rate_windows to service_role;

create function public.employee_login_reserve_attempt(p_id_hash text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare
 w timestamptz:=pg_catalog.date_bin(interval '10 minutes',pg_catalog.clock_timestamp(),timestamptz '2000-01-01 00:00:00+00');
 n integer; a integer;
begin
 if p_id_hash is null or p_id_hash !~ '^[0-9a-f]{64}$' then return false; end if;
 -- Always reserve global budget first, including nonexistent IDs. Atomic row update
 -- serializes concurrent requests; cap counter to avoid overflow.
 insert into public.employee_login_rate_windows as b(bucket,window_start,attempts)
 values('global',w,1)
 on conflict(bucket,window_start) do update set attempts=least(b.attempts+1,301)
 returning attempts into n;
 if n>300 then return false; end if;
 insert into public.employee_login_rate_windows as b(bucket,window_start,attempts)
 values('id:'||p_id_hash,w,1)
 on conflict(bucket,window_start) do update set attempts=least(b.attempts+1,301)
 returning attempts into a;
 return a<=5;
end $$;
revoke all on function public.employee_login_reserve_attempt(text) from public,anon,authenticated;
grant execute on function public.employee_login_reserve_attempt(text) to service_role;
-- Bounded cleanup operation; scheduling and retention acceptance still required.
create index employee_login_rate_window_expiry on public.employee_login_rate_windows(window_start);
create function public.employee_login_purge_expired() returns integer
language plpgsql security invoker set search_path='' as $cleanup$
declare removed integer;
begin
 with expired as (
   select bucket,window_start from public.employee_login_rate_windows
   where window_start<pg_catalog.clock_timestamp()-interval '24 hours'
   order by window_start,bucket limit 1000 for update skip locked
 )
 delete from public.employee_login_rate_windows w using expired e
 where w.bucket=e.bucket and w.window_start=e.window_start;
 get diagnostics removed=row_count;
 return removed;
end $cleanup$;
revoke all on function public.employee_login_purge_expired() from public,anon,authenticated;
grant execute on function public.employee_login_purge_expired() to service_role;
-- Schedule a trusted service-only retention job after staging tests. Do not expose it to a browser.
-- Fixed-window boundary bursts, targeted account lockout and global availability must be tested.
-- Do not store raw employee IDs, passwords or IP addresses in this table.
