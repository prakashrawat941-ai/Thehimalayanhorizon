-- Reconcile already-linked active catalogue locations, never replace existing coordinates.
with candidates as (
 select p.location_id,min(p.lat) as lat,min(p.lng) as lng,min(p.name) as name
 from public.places p where p.is_active and p.location_id is not null
 group by p.location_id having count(*)=1
)
update public.locations l set lat=c.lat,lng=c.lng
from candidates c where l.id=c.location_id and l.is_published
 and l.lat is null and l.lng is null and lower(trim(l.name))=lower(trim(c.name))
 and c.lat between 28 and 32 and c.lng between 77 and 82;
