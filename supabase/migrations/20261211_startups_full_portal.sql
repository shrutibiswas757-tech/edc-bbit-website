-- Upgrade startup_directory for full Entrepreneurship & Startups portal:
-- - Allow deleting startup records (enforced by admin RLS)
-- - Allow saving drafts with only a name and publishing with optional cover photo
-- - Add UPDATE/DELETE policies for startup-pictures storage objects
-- - Seed complete FSL record (preserving existing admin edits) and @settings defaults

begin;

create table if not exists public.startup_directory (
  id text primary key,
  content jsonb not null default '{}',
  published boolean not null default false
);

alter table public.startup_directory enable row level security;

grant select on public.startup_directory to anon, authenticated;
grant insert, update, delete on public.startup_directory to authenticated;

drop policy if exists "Read published startup content" on public.startup_directory;
create policy "Read published startup content"
  on public.startup_directory
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Startup administrators" on public.startup_directory;
create policy "Startup administrators"
  on public.startup_directory
  for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Relax the legacy cover-required constraint BEFORE seeding, because '@settings'
-- is published but has no cover picture and would violate it otherwise.
alter table public.startup_directory drop constraint if exists published_picture;
alter table public.startup_directory drop constraint if exists startup_name_required;

-- Backfill full FSL record before adding name constraint; preserve any admin edits already saved.
insert into public.startup_directory (id, content, published)
values (
  'fsl',
  $fsl${
    "name": "FSL – Firewall Security Lab",
    "batch": "",
    "sector": "Software & cybersecurity",
    "tagline": "Empowering Institutions Through Technology & Innovation.",
    "website": "https://hms.bbit-campus.cloud/login",
    "story": "FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.",
    "description": "FSL uses technology to solve real-world problems, digitise institutions and develop practical software products.",
    "services": [
      "Software Development — Custom software for colleges, institutions and businesses.",
      "Web Development — Modern, responsive websites and web applications.",
      "Campus Automation — Digital systems for manual campus processes.",
      "Facility Management System (FMS) — Tools for campus facilities and maintenance.",
      "Student Project Platform — FSL Code Arena lets students submit and showcase projects.",
      "Cybersecurity Solutions — Digital protection and security awareness.",
      "UI/UX & Product Design — Modern, user-friendly digital experiences.",
      "Digital Innovation — Turning new ideas into working software products."
    ],
    "founders": [
      { "id": "fsl-ceo", "name": "Iqramul", "role": "CEO", "batch": "", "linkedin": "", "photo": null },
      { "id": "fsl-coo", "name": "Wasif", "role": "COO", "batch": "", "linkedin": "", "photo": null },
      { "id": "fsl-cfo", "name": "Safdar", "role": "CFO", "batch": "", "linkedin": "", "photo": null },
      { "id": "fsl-cto", "name": "Ankit", "role": "CTO", "batch": "", "linkedin": "", "photo": null },
      { "id": "fsl-cmo", "name": "Mustaan Ali", "role": "CMO", "batch": "", "linkedin": "", "photo": null }
    ],
    "background": { "small": "assets/startups/fsl-640.webp", "smallWidth": 640, "large": "assets/startups/fsl-1600.webp", "width": 1600, "height": 900 },
    "focus": { "x": 50, "y": 40 },
    "logo": { "small": "assets/startups/fsl-ecampus-180.webp", "smallWidth": 180, "large": "assets/startups/fsl-ecampus-512.webp", "width": 512, "height": 512 },
    "gallery": [
      { "small": "assets/startups/fsl-640.webp", "smallWidth": 640, "large": "assets/startups/fsl-1600.webp", "width": 1600, "height": 900 },
      { "small": "assets/startups/fsl-ecampus-180.webp", "smallWidth": 180, "large": "assets/startups/fsl-ecampus-512.webp", "width": 512, "height": 512 }
    ],
    "stage": "",
    "year": "",
    "socialLinks": {},
    "achievements": [],
    "featured": true
  }$fsl$::jsonb,
  true
)
on conflict (id) do update
set content = excluded.content || public.startup_directory.content;

-- Seed editable @settings defaults (hero, about, sectors, batches) if absent.
insert into public.startup_directory (id, content, published)
values (
  '@settings',
  $settings${
    "hero": "Meet the student founders and campus ventures supported by EDC BBIT — turning bold campus ideas into real products and startups.",
    "about": "The Entrepreneurship Development Cell (EDC) at Budge Budge Institute of Technology supports student entrepreneurs from early ideation and hackathons to prototyping, mentorship, and campus venture launches.",
    "sectors": ["Software & cybersecurity", "EdTech", "HealthTech", "FinTech", "CleanTech", "AI & Robotics", "E-Commerce"],
    "batches": ["2021-2025", "2022-2026", "2023-2027", "2024-2028"]
  }$settings$::jsonb,
  true
)
on conflict (id) do nothing;

-- Require only a non-empty startup name for startup rows ('@' rows exempt).
alter table public.startup_directory
  add constraint startup_name_required check (
    left(id, 1) = '@' or length(btrim(coalesce(content ->> 'name', ''))) > 0
  );

-- Ensure startup-pictures bucket & full admin storage policies exist.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('startup-pictures', 'startup-pictures', true, 3145728, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
set allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

drop policy if exists "Upload startup pictures" on storage.objects;
create policy "Upload startup pictures"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'startup-pictures'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Update startup pictures" on storage.objects;
create policy "Update startup pictures"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'startup-pictures'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'startup-pictures'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Delete startup pictures" on storage.objects;
create policy "Delete startup pictures"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'startup-pictures'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

notify pgrst, 'reload schema';
commit;
