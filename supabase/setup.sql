create table if not exists public.site_content (
  key text primary key check (
    key in ('events', 'members', 'stats', 'initiatives', 'homepage', 'speakers')
  ),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

with cleaned_members as (
  select
    content.key,
    coalesce(
      jsonb_agg(roster.member order by roster.ordinality)
        filter (
          where concat_ws(
            ' ',
            roster.member ->> 'role',
            roster.member ->> 'designation',
            roster.member ->> 'badge',
            roster.member ->> 'category'
          ) !~* 'past[[:space:]_-]+vol(unteer|enteer)s?'
        ),
      '[]'::jsonb
    ) as value,
    bool_or(
      concat_ws(
        ' ',
        roster.member ->> 'role',
        roster.member ->> 'designation',
        roster.member ->> 'badge',
        roster.member ->> 'category'
      ) ~* 'past[[:space:]_-]+vol(unteer|enteer)s?'
    ) as has_past_volunteers
  from public.site_content as content
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(content.value) = 'array' then content.value
      else '[]'::jsonb
    end
  )
    with ordinality as roster(member, ordinality)
  where content.key = 'members'
    and jsonb_typeof(content.value) = 'array'
  group by content.key
)
update public.site_content as content
set value = cleaned_members.value,
    updated_at = now()
from cleaned_members
where content.key = cleaned_members.key
  and cleaned_members.has_past_volunteers;

alter table public.site_content enable row level security;

-- Membership applications are private; only approved public profile fields are exposed by RPC.
create table if not exists public.join_requests (
  id text primary key,
  pass_id text not null,
  name text not null,
  email text not null,
  phone text not null,
  roll text not null,
  dept text not null,
  year text not null,
  interests jsonb not null default '[]'::jsonb,
  reason text not null default '',
  idea text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
-- Identity claims reserve all historical emails and mobile numbers, including repeated legacy records.
-- Duplicate requests are preserved; one claim per normalized identifier blocks future reuse.
create table if not exists public.join_request_identity_claims (
  identity_kind text not null check (identity_kind in ('email', 'phone')),
  identity_value text not null,
  request_id text not null,
  claimed_at timestamptz not null default now(),
  primary key (identity_kind, identity_value)
);
alter table public.join_request_identity_claims enable row level security;
revoke all on public.join_request_identity_claims from public, anon, authenticated;
revoke insert on public.join_requests from anon, authenticated;
drop policy if exists "Anyone can submit pending applications" on public.join_requests;
insert into public.join_request_identity_claims (identity_kind, identity_value, request_id)
select 'email', normalized_email, request_id
from (
  select distinct on (lower(btrim(email)))
    lower(btrim(email)) as normalized_email, id as request_id
  from public.join_requests
  where btrim(email) <> ''
  order by lower(btrim(email)), created_at, id
) as legacy_emails
on conflict (identity_kind, identity_value) do nothing;
insert into public.join_request_identity_claims (identity_kind, identity_value, request_id)
select 'phone', normalized_phone, request_id
from (
  select distinct on (regexp_replace(phone, '[^0-9]', '', 'g'))
    regexp_replace(phone, '[^0-9]', '', 'g') as normalized_phone, id as request_id
  from public.join_requests
  where regexp_replace(phone, '[^0-9]', '', 'g') <> ''
  order by regexp_replace(phone, '[^0-9]', '', 'g'), created_at, id
) as legacy_phones
on conflict (identity_kind, identity_value) do nothing;
alter table public.join_requests enable row level security;
grant select, update on public.join_requests to authenticated;
drop policy if exists "Admins can manage applications" on public.join_requests;
create policy "Admins can manage applications" on public.join_requests for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create or replace function public.submit_join_request(
  p_id text,
  p_pass_id text,
  p_name text,
  p_email text,
  p_phone text,
  p_roll text,
  p_dept text,
  p_year text,
  p_interests jsonb,
  p_reason text,
  p_idea text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  if v_email = '' or v_phone = '' then
    raise exception using errcode = '22023', message = 'A valid email and mobile number are required.';
  end if;

  insert into public.join_request_identity_claims (identity_kind, identity_value, request_id)
  values ('email', v_email, p_id), ('phone', v_phone, p_id);

  insert into public.join_requests (
    id, pass_id, name, email, phone, roll, dept, year, interests, reason, idea, status
  ) values (
    p_id, p_pass_id, p_name, v_email, v_phone, p_roll, p_dept, p_year,
    coalesce(p_interests, '[]'::jsonb), coalesce(p_reason, ''), coalesce(p_idea, ''), 'Pending'
  );
end
$$;
revoke all on function public.submit_join_request(text, text, text, text, text, text, text, text, jsonb, text, text) from public;
grant execute on function public.submit_join_request(text, text, text, text, text, text, text, text, jsonb, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
create or replace function public.get_approved_members()
returns table (id text, name text, dept text, year text, interests jsonb, approved_at timestamptz)
language sql stable security definer set search_path = public as $$
  select pass_id, name, dept, year, interests, reviewed_at from public.join_requests where status = 'Approved' order by reviewed_at desc;
$$;
grant execute on function public.get_approved_members() to anon, authenticated;

create table if not exists public.calendar_events (
  id text primary key, title text not null, start_date date not null, start_time time not null,
  end_date date not null, end_time time not null, venue text not null, description text not null,
  category text not null default 'general',
  published boolean not null default true, updated_at timestamptz not null default now()
);
alter table public.calendar_events add column if not exists category text not null default 'general';
alter table public.calendar_events enable row level security;
grant select on public.calendar_events to anon, authenticated;
grant insert, update, delete on public.calendar_events to authenticated;
drop policy if exists "Public can read published calendar events" on public.calendar_events;
create policy "Public can read published calendar events" on public.calendar_events for select to anon, authenticated using (published = true);
drop policy if exists "Admins can manage calendar events" on public.calendar_events;
create policy "Admins can manage calendar events" on public.calendar_events for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.contact_messages (
  id text primary key, name text not null, email text not null, subject text not null default '',
  message text not null, created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
grant insert on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "Admins can read contact messages" on public.contact_messages;
create policy "Admins can read contact messages" on public.contact_messages for select to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages" on public.contact_messages for delete to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

drop policy if exists "Public can read published site content" on public.site_content;
create policy "Public can read published site content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site content" on public.site_content;
create policy "Admins can insert site content"
  on public.site_content
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update site content" on public.site_content;
create policy "Admins can update site content"
  on public.site_content
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete site content" on public.site_content;
create policy "Admins can delete site content"
  on public.site_content
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Entrepreneurship & Startups directory and pictures storage
create table if not exists public.startup_directory (
  id text primary key,
  content jsonb not null default '{}',
  published boolean not null default false
);

-- Drop the legacy cover-required constraint BEFORE seeding, because '@settings'
-- is published but has no cover picture and would violate it otherwise.
alter table public.startup_directory drop constraint if exists published_picture;
alter table public.startup_directory drop constraint if exists startup_name_required;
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

alter table public.startup_directory
  add constraint startup_name_required check (
    left(id, 1) = '@' or length(btrim(coalesce(content ->> 'name', ''))) > 0
  );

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
