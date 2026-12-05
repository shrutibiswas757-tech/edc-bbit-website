-- Preserve legacy join requests, including duplicates, while reserving every email and phone for future checks.
-- Submissions go through submit_join_request so identity claims and requests are inserted atomically.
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
