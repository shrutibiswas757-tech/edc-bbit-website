begin;

alter table public.startup_directory
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.startup_directory drop constraint if exists published_picture;

update public.startup_directory
set content = '{"successful":true,"featured":true,"slug":"fsl"}'::jsonb || content
where id = 'fsl';

-- Recreate the cover-required check BEFORE seeding samples. Each sample carries
-- its own "background", so the constraint can hold for all new/updated rows;
-- NOT VALID avoids failing on pre-existing rows (e.g., '@settings' or drafts
-- without a cover).
alter table public.startup_directory add constraint published_picture check (
  not published or id in ('@home','@directory','@cover','@about') or coalesce(content #>> '{background,large}', '') <> ''
) not valid;

drop policy if exists "Read published startup content" on public.startup_directory;
create policy "Read published startup content" on public.startup_directory for select using
  (published and (id in ('@home','@directory','@cover','@about') or content->'successful' = 'true'::jsonb));

grant delete on public.startup_directory to authenticated;

create unique index if not exists startup_public_slug on public.startup_directory
  ((coalesce(content->>'slug',id))) where left(id,1) <> '@';

create or replace function public.validate_startup_record() returns trigger language plpgsql set search_path='' as $$
declare
  c jsonb := new.content; entry jsonb; k text; url text; urls text[] := '{}';
begin
  if jsonb_typeof(c) <> 'object' or octet_length(c::text)>200000 then raise exception 'Invalid startup content'; end if;
  new.updated_at := now();
  if tg_op='UPDATE' then new.created_at := old.created_at; end if;
  if left(new.id,1)='@' then
    if new.id not in ('@home','@directory','@cover','@about','@settings') then raise exception 'Unknown site setting'; end if;
  else
    if length(trim(coalesce(c->>'name',case when new.id='fsl' then 'FSL' end,''))) not between 1 and 200 then raise exception 'Enter a startup name'; end if;
    if coalesce(c->>'slug',new.id) !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or coalesce(c->>'slug',new.id) in ('about','directory') then raise exception 'Invalid or reserved startup slug'; end if;
    if coalesce(c->>'batch','') <> '' and (c->>'batch' !~ '^[0-9]{4}-[0-9]{4}$' or left(c->>'batch',4)>=right(c->>'batch',4)) then raise exception 'Invalid batch'; end if;
    foreach k in array array['successful','featured'] loop
      if c ? k and jsonb_typeof(c->k)<>'boolean' then raise exception 'Invalid flag'; end if;
    end loop;
    foreach k in array array['gallery','founders','socials','achievements','team','services'] loop
      if c ? k and jsonb_typeof(c->k)<>'array' then raise exception 'Expected a list for %',k; end if;
    end loop;
    for entry in select value from jsonb_array_elements(coalesce(c->'founders','[]')) loop
      if jsonb_typeof(entry)<>'object' or coalesce(trim(entry->>'name'),'')='' then raise exception 'Founder needs a name'; end if;
      urls := urls || array[entry->>'linkedin'];
    end loop;
    for entry in select value from jsonb_array_elements(coalesce(c->'socials','[]')) loop
      if jsonb_typeof(entry)<>'string' then raise exception 'Invalid social link'; end if;
      urls := urls || array[entry #>> '{}'];
    end loop;
    urls := urls || array[c->>'website'];
    foreach url in array urls loop
      if coalesce(url,'')<>'' and url !~* '^https?://[^[:space:]/]+[^[:space:]]*$' then raise exception 'Invalid web address'; end if;
    end loop;
  end if;
  for entry in select value from jsonb_array_elements(coalesce(c->'gallery','[]') || jsonb_build_array(c->'background',c->'logo',c->'picture'))
               union all select value->'photo' from jsonb_array_elements(coalesce(c->'founders','[]')) loop
    if entry is null or entry='null'::jsonb then continue; end if;
    if jsonb_typeof(entry)<>'object' or coalesce(entry->>'large','')='' then raise exception 'Invalid picture'; end if;
    foreach url in array array[entry->>'large',entry->>'small'] loop
      if url is not null and url !~* '^(https?://[^[:space:]/]+[^[:space:]]*|assets/[a-zA-Z0-9_./-]+)$' then raise exception 'Invalid picture URL'; end if;
    end loop;
  end loop;
  return new;
end $$;

drop trigger if exists validate_startup on public.startup_directory;
create trigger validate_startup before insert or update on public.startup_directory for each row execute function public.validate_startup_record();

insert into public.startup_directory(id,published,content)
select slug,published,jsonb_build_object('name','SAMPLE · '||title,'slug',slug,'tagline','Illustrative campus venture',
  'story','Sample profile for exploring the EDC BBIT directory.','sector',sector,'batch',batch,'stage','Prototype',
  'successful',successful,'featured',featured,'sample',true,'gallery','[]'::jsonb,'focus','{"x":50,"y":40}'::jsonb,
  'background','{"large":"assets/startups/campus.jpg","width":1440,"height":900}'::jsonb)
from (values
 ('sample-campus-loop','Campus Loop','Education','2022-2026',true,true,true),
 ('sample-green-grid','Green Grid','Clean technology','2023-2027',true,true,true),
 ('sample-workshop','Workshop Studio','Design','2021-2025',true,true,false),
 ('sample-sensor','Sensor Lab','Electronics','2024-2028',false,true,false),
 ('sample-seed','Seed Collective','Agriculture','2023-2027',true,false,false)
) as samples(slug,title,sector,batch,published,successful,featured)
on conflict (id) do nothing;

notify pgrst,'reload schema';

commit;