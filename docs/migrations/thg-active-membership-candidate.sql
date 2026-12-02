-- Step 30 candidate; NOT applied. Stage in isolated transaction and run all regression fixtures before release.
-- Existing functions only check membership and AAL2; both must enforce canonical access.
create or replace function private.management_role() returns text
language sql stable security definer set search_path='' as $$
 select m.role from public.management_members m
 join public.employees e on e.user_id=m.user_id and e.role=m.role
 where m.user_id=auth.uid() and auth.jwt()->>'aal'='aal2'
 and e.access_status='active' and e.employment_status in ('active','on_leave')
$$;
create or replace function private.require_member() returns text
language plpgsql stable security definer set search_path='' as $$
declare r text;
begin
 if auth.uid() is null then perform private.api_error('AUTH_REQUIRED'); end if;
 -- Preserve prior error ordering: a non-member is denied before MFA is requested.
 if not exists(select 1 from public.management_members where user_id=auth.uid()) then perform private.api_error('PERMISSION_DENIED'); end if;
 if coalesce(auth.jwt()->>'aal','')<>'aal2' then perform private.api_error('MFA_REQUIRED'); end if;
 r:=private.management_role();
 if r is null then perform private.api_error('PERMISSION_DENIED'); end if;
 return r;
end $$;
-- CREATE OR REPLACE preserves existing function ACLs; explicitly verify grants, owners and dependencies.
-- Review direct RPCs using other authorization helpers, invitation/claim flow, RLS recursion,
-- suspended/revoked/ended accounts, legacy fixtures and independent admin access before applying.
