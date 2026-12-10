-- Keep profile details in the protected database rather than in the public JS.
insert into public.startup_directory(id,published,content)
values ('fsl',true,'{"successful":true,"featured":true,"slug":"fsl","founders":[],"socials":[],"achievements":[],"stage":"","name":"FSL – Firewall Security Lab","batch":"","sector":"Software & cybersecurity","tagline":"Empowering Institutions Through Technology & Innovation.","website":"https://hms.bbit-campus.cloud/login","story":"FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.","services":["Software Development — Custom software for colleges, institutions and businesses.","Web Development — Modern, responsive websites and web applications.","Campus Automation — Digital systems for manual campus processes.","Facility Management System (FMS) — Tools for campus facilities and maintenance.","Student Project Platform — FSL Code Arena lets students submit and showcase projects.","Cybersecurity Solutions — Digital protection and security awareness.","UI/UX & Product Design — Modern, user-friendly digital experiences.","Digital Innovation — Turning new ideas into working software products."],"team":["CEO — Iqramul","COO — Wasif","CFO — Safdar","CTO — Ankit","CMO — Mustaan Ali"],"background":{"small":"assets/startups/fsl-640.webp","smallWidth":640,"large":"assets/startups/fsl-1600.webp","width":1600,"height":900},"focus":{"x":50,"y":40},"logo":{"small":"assets/startups/fsl-ecampus-180.webp","smallWidth":180,"large":"assets/startups/fsl-ecampus-512.webp","width":512,"height":512},"gallery":[{"small":"assets/startups/fsl-640.webp","smallWidth":640,"large":"assets/startups/fsl-1600.webp","width":1600,"height":900},{"small":"assets/startups/fsl-ecampus-180.webp","smallWidth":180,"large":"assets/startups/fsl-ecampus-512.webp","width":512,"height":512}]}'::jsonb)
on conflict (id) do update set content = excluded.content || public.startup_directory.content;
-- Enforce rich text and link field types at the database boundary.
create or replace function public.check_startup_fields(c jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare k text; item jsonb; v jsonb;
begin
  foreach k in array array['name','slug','tagline','description','story','stage','sector','batch','text'] loop
    if c ? k and jsonb_typeof(c->k)<>'string' then return false; end if;
  end loop;
  if c ? 'links' then
    if jsonb_typeof(c->'links')<>'object' then return false; end if;
    for k,v in select key,value from jsonb_each(c->'links') loop
      if k not in ('website','linkedin','instagram','other') or jsonb_typeof(v)<>'string'
        or (v #>> '{}' <> '' and v #>> '{}' !~* '^https?://[^/[:space:]]+[^[:space:]]*$') then return false; end if;
    end loop;
  end if;
  foreach k in array array['achievements','services','team','socials'] loop
    if c ? k then
      if jsonb_typeof(c->k)<>'array' then return false; end if;
      if exists(select 1 from jsonb_array_elements(c->k) e where jsonb_typeof(e)<>'string') then return false; end if;
    end if;
  end loop;
  for item in select value from jsonb_array_elements(coalesce(c->'founders','[]')) loop
    foreach k in array array['name','role','year','department','linkedin'] loop
      if item ? k and jsonb_typeof(item->k)<>'string' then return false; end if;
    end loop;
  end loop;
  if c ? 'focus' then
    foreach k in array array['x','y'] loop
      if jsonb_typeof(c->'focus'->k) is distinct from 'number' or (c->'focus'->>k)::numeric not between 0 and 100 then return false; end if;
    end loop;
  end if;
  return true;
end $$;
alter table public.startup_directory drop constraint if exists valid_showcase_fields;
alter table public.startup_directory add constraint valid_showcase_fields check
  (public.check_startup_fields(content) and (not(content ? 'status') or content->>'status' = case when published then 'published' else 'draft' end)
   and (not(content ? 'coverImage') or content->'coverImage' = content->'background'));
