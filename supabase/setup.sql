create table if not exists public.site_content (
  key text primary key check (
    key in ('events', 'members', 'stats', 'initiatives', 'homepage')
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
-- Enforce one application per normalized email and mobile number when existing rows permit it.
-- If older duplicate submissions exist, preserve them and report a warning instead of deleting data.
do $$
begin
  if exists (
    select 1 from public.join_requests
    group by lower(btrim(email))
    having count(*) > 1
  ) or exists (
    select 1 from public.join_requests
    group by regexp_replace(phone, '[^0-9]', '', 'g')
    having count(*) > 1
  ) then
    raise warning 'Join request uniqueness indexes were not installed because existing duplicate emails or mobile numbers were found. Review and resolve duplicates, then run supabase/migrations/20261205_join_request_unique_identity.sql.';
  else
    execute 'create unique index if not exists join_requests_email_normalized_uidx on public.join_requests ((lower(btrim(email))))';
    execute $index$create unique index if not exists join_requests_phone_normalized_uidx on public.join_requests ((regexp_replace(phone, '[^0-9]', '', 'g')))$index$;
  end if;
end
$$;
alter table public.join_requests enable row level security;
grant insert on public.join_requests to anon, authenticated;
grant select, update on public.join_requests to authenticated;
drop policy if exists "Anyone can submit pending applications" on public.join_requests;
create policy "Anyone can submit pending applications" on public.join_requests for insert to anon, authenticated with check (status = 'Pending');
drop policy if exists "Admins can manage applications" on public.join_requests;
create policy "Admins can manage applications" on public.join_requests for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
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
