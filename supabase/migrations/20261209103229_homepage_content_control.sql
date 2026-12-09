create table public.homepage_content (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('gallery','banner','story','update','feature','location')),
 title text not null check(char_length(title) between 1 and 160),
 body text not null default '' check(char_length(body)<=12000),
 media_url text not null default '' check(char_length(media_url)<=2048),
 media_type text not null default 'image' check(media_type in ('image','video')),
 alt_text text not null default '' check(char_length(alt_text)<=300),
 link_url text not null default '' check(char_length(link_url)<=2048),
 link_label text not null default '' check(char_length(link_label)<=80),
 icon text not null default 'mountain' check(icon in ('mountain','car','house','map','camera','sparkles','briefcase','heart')),
 active boolean not null default false,
 priority integer not null default 0 check(priority between 0 and 10000),
 pinned boolean not null default false,
 starts_at timestamptz,
 ends_at timestamptz,
 expire_24h boolean not null default false,
 published_at timestamptz,
 city text not null default '' check(char_length(city)<=120),
 address text not null default '' check(char_length(address)<=500),
 phone text not null default '' check(char_length(phone)<=40),
 email text not null default '' check(char_length(email)<=254),
 lat double precision,
 lng double precision,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (ends_at is null or starts_at is null or ends_at>starts_at),
 check ((lat is null and lng is null) or (lat is not null and lng is not null and lat between -90 and 90 and lng between -180 and 180 and not(lat=0 and lng=0))),
 check (media_url='' or media_url ~ '^/img/[A-Za-z0-9._/-]+$' or media_url ~ '^https://[^[:space:]]+$'),
 check (link_url='' or link_url ~ '^/[^/\\[:space:]][^\\[:space:]]*$' or link_url='/' or link_url ~ '^https://[^[:space:]]+$'),
 check (not active or kind not in ('gallery','banner','story') or (media_url<>'' and (media_type='video' or alt_text<>''))),
 check (kind='story' or media_type='image'),
 check (not active or kind<>'location' or (city<>'' and address<>''))
);
create index homepage_content_public_idx on public.homepage_content(kind,active,priority);
create function private.homepage_content_touch() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at=now();
 if new.active and (tg_op='INSERT' or not old.active) then new.published_at=now();
 elsif tg_op='UPDATE' then new.published_at=old.published_at;
 else new.published_at=null;
 end if;
 return new;
end $$;
revoke all on function private.homepage_content_touch() from public,anon,authenticated;
create trigger homepage_content_touch before insert or update on public.homepage_content for each row execute function private.homepage_content_touch();
alter table public.homepage_content enable row level security;
revoke all on public.homepage_content from anon,authenticated,public;
grant select on public.homepage_content to anon,authenticated;
grant insert,update,delete on public.homepage_content to authenticated;
create policy homepage_visible on public.homepage_content for select to anon,authenticated using (active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) and (kind<>'story' or not expire_24h or (greatest(published_at,starts_at)+interval '24 hours'>now())));
create policy homepage_admin_all on public.homepage_content for all to authenticated using ((select private.is_admin()) and (select auth.jwt()->>'aal')='aal2') with check ((select private.is_admin()) and (select auth.jwt()->>'aal')='aal2');
alter publication supabase_realtime add table public.homepage_content;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('homepage-media','homepage-media',true,20971520,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy homepage_media_insert on storage.objects for insert to authenticated with check(bucket_id='homepage-media' and (select private.is_admin()) and (select auth.jwt()->>'aal')='aal2');
create policy homepage_media_read on storage.objects for select to authenticated using(bucket_id='homepage-media' and (select private.is_admin()) and (select auth.jwt()->>'aal')='aal2');
-- Existing editorial content, migrated from the V21 homepage (no fictitious customer content).
insert into public.homepage_content(kind,title,body,media_url,alt_text,link_url,link_label,active,priority) values
('story','Munsiyari','Wake up to Panchachuli. Snow peaks, village trails and homestays at the edge of Kumaon.','/img/commons/munsiyari.webp','Panchachuli peaks','/destinations','Explore destinations',true,1),
('story','Homestays','Stay with pahadi families. Home-cooked food and real village life.','/img/commons/village.webp','Kumaoni village','/homestays','Find a homestay',true,2),
('story','Instant Cab','A seat on every mountain road.','/img/commons/kumaon.webp','Kumaon landscape','/cab','Find a ride',true,3),
('story','Almora','Old lanes of Almora. Temples, bazaars and Kumaoni heritage on foot.','/img/commons/almora.webp','Almora town','/destinations','Explore destinations',true,4),
('story','Pahadi food','Mandua roti, bhatt and local greens.','/img/thh/food-thali.webp','Pahadi food','/village-tours','See village tours',true,5),
('story','Workation','Your desk, with a view.','/img/thh/work-balcony.webp','Mountain workspace','/workspaces','Find a workspace',true,6),
('story','Aipan art','Kumaon’s red-and-white folk art.','/img/thh/aipan-ganesh.webp','Aipan artwork','/village-tours','See village tours',true,7),
('story','Jageshwar','Stone temples in a deodar forest.','/img/commons/jageshwar.webp','Jageshwar temples','/destinations','Explore destinations',true,8),
('story','Partners','Host travellers with us.','/img/home/c-walk.jpg','Village walk','/partner/join','Become a partner',true,9),
('banner','Shared seats on mountain roads.','Local drivers publish rides. Book only the seats you need.','/img/commons/hero.webp','Panchachuli peaks','/cab','Find a ride',true,1),
('banner','Stay where the hills feel like home.','Send a request — the host confirms.','/img/commons/village.webp','Kumaoni village','/homestays','Explore homestays',true,2),
('banner','Run a homestay, tour or workspace?','Join The Himalayan Horizon network.','/img/home/c-walk.jpg','Village walk','/partner/join','Become a partner',true,3);

