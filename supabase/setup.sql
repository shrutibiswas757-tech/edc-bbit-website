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
