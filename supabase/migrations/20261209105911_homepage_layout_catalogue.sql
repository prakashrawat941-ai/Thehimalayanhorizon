-- Extend the existing section catalogue, keeping existing content and IDs.
alter table public.home_sections drop constraint home_sections_kind_check;
alter table public.home_sections add constraint home_sections_kind_check check (kind in ('hero','themes','destinations','itineraries','villages','stays','workspaces','cabs','partner_cta','text','trust','season','map','sample_plan','today_rides','stories','services','campaigns','updates','features','gallery','install','culture','why','season_guide','closing','reviews'));
create unique index home_sections_singleton_kind on public.home_sections(kind) where kind <> 'text';
update public.home_sections set position=position*10;
insert into public.home_sections(kind,position,title,enabled) values
('stories',0,'Stories',true),('services',11,'Our Services',true),('campaigns',12,'Highlights',true),
('updates',13,'What''s New',true),('features',14,'New Features',true),('gallery',15,'Photo Gallery',true),
('install',150,'Install the travel app',true),('culture',160,'Aipan & Life in the Pahad',true),
('why',170,'',true),('season_guide',180,'',true),('closing',190,'',true),('reviews',200,'Customer Reviews',true)
on conflict (kind) where kind <> 'text' do nothing;
update public.site_settings set value=value||'{"sections_v2":true}'::jsonb where key='home_layout';

