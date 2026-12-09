-- Public directory is a deliberately limited projection, not a grant on private tables.
-- The private helper is outside the exposed API schema; the public wrapper is invoker-security.
create function private.thh_network_directory_rows()
returns table(public_id text, kind text, name text, area text, lat double precision, lng double precision, location_slug text, categories text[])
language sql stable security definer set search_path = '' as $$
  with configured as (
    select e.key as office_id, e.value as point
    from public.site_settings s
    cross join lateral pg_catalog.jsonb_each(case when pg_catalog.jsonb_typeof(s.value)='object' then s.value else '{}'::jsonb end) e
    where s.key='network_office_locations'
  ), valid_offices as (
    select office_id,
      case when pg_catalog.jsonb_typeof(point->'lat')='number' then (point->>'lat')::numeric end as lat,
      case when pg_catalog.jsonb_typeof(point->'lng')='number' then (point->>'lng')::numeric end as lng
    from configured
  )
  select 'office:' || o.public_id, 'office'::text, o.name,
    pg_catalog.concat_ws(', ',o.village,o.district,o.state),
    c.lat::double precision,c.lng::double precision,null::text,array[]::text[]
  from public.offices o join valid_offices c on c.office_id=o.public_id
  where o.status='active' and o.approval_id is not null
    and c.lat between -90 and 90 and c.lng between -180 and 180
    and not (c.lat=0 and c.lng=0)
  union all
  select 'partner:' || pg_catalog.md5(p.id::text), 'partner', p.business_name,
    pg_catalog.concat_ws(', ',l.name,l.district),l.lat,l.lng,l.slug,p.categories
  from public.partners p join public.locations l on l.id=p.location_id
  where p.status='approved' and l.is_published
    and l.lat between -90 and 90 and l.lng between -180 and 180
    and not (l.lat=0 and l.lng=0)
    and (exists(select 1 from public.homestays h where h.partner_id=p.id and h.status='approved')
      or exists(select 1 from public.workspaces w where w.partner_id=p.id and w.status='approved')
      or exists(select 1 from public.village_tours t where t.partner_id=p.id and t.status='approved'))
$$;
revoke all on function private.thh_network_directory_rows() from public,anon,authenticated;
grant execute on function private.thh_network_directory_rows() to anon,authenticated;
create function public.thh_network_directory()
returns table(public_id text, kind text, name text, area text, lat double precision, lng double precision, location_slug text, categories text[])
language sql stable security invoker set search_path = '' as $$
  select * from private.thh_network_directory_rows()
$$;
revoke all on function public.thh_network_directory() from public,anon,authenticated;
grant execute on function public.thh_network_directory() to anon,authenticated;
comment on function public.thh_network_directory() is 'Public-approved office and partner directory. No staff, owner IDs, private contact fields or notes.';
