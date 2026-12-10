begin;
create table if not exists public.startup_directory (
  id text primary key, content jsonb not null default '{}', published boolean not null default false,
  constraint published_picture check (
    not published or id in ('@home','@directory') or coalesce(content #>> '{background,large}', '') <> ''
  )
);
alter table public.startup_directory enable row level security;
grant select on public.startup_directory to anon, authenticated;
grant insert, update on public.startup_directory to authenticated;
drop policy if exists "Read published startup content" on public.startup_directory;
create policy "Read published startup content" on public.startup_directory for select using (published);
drop policy if exists "Startup administrators" on public.startup_directory;
create policy "Startup administrators" on public.startup_directory for all to authenticated
  using (auth.jwt()->'app_metadata'->>'role' = 'admin')
  with check (auth.jwt()->'app_metadata'->>'role' = 'admin');
insert into public.startup_directory (id,content,published) values
  ('fsl','{"name":"FSL – Firewall Security Lab","background":{"small":"assets/startups/fsl-640.webp","smallWidth":640,"large":"assets/startups/fsl-1600.webp","width":1600,"height":900}}',true)
on conflict (id) do nothing;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('startup-pictures','startup-pictures',true,3145728,array['image/webp'])
on conflict (id) do nothing;
drop policy if exists "Upload startup pictures" on storage.objects;
create policy "Upload startup pictures" on storage.objects for insert to authenticated
  with check (bucket_id='startup-pictures' and auth.jwt()->'app_metadata'->>'role'='admin');
notify pgrst, 'reload schema';
commit;
