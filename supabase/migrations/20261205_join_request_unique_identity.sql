-- Enforce one join application per normalized email and mobile number, across all statuses.
-- No existing rows are modified or deleted. If collisions exist, the error reports request IDs.
do $$
declare
  email_conflicts text;
  phone_conflicts text;
begin
  select string_agg(format('%s requests [IDs: %s]', duplicate_count, request_ids), '; ')
  into email_conflicts
  from (
    select count(*) as duplicate_count,
           string_agg(id, ', ' order by created_at, id) as request_ids
    from public.join_requests
    group by lower(btrim(email))
    having count(*) > 1
  ) as duplicate_emails;

  select string_agg(format('%s requests [IDs: %s]', duplicate_count, request_ids), '; ')
  into phone_conflicts
  from (
    select count(*) as duplicate_count,
           string_agg(id, ', ' order by created_at, id) as request_ids
    from public.join_requests
    group by regexp_replace(phone, '[^0-9]', '', 'g')
    having count(*) > 1
  ) as duplicate_phones;

  if email_conflicts is not null or phone_conflicts is not null then
    raise exception using message = format(
      'Join request uniqueness migration stopped without changing rows. Duplicate email groups: %s. Duplicate mobile groups: %s. Review the listed request IDs and resolve conflicts, then rerun this migration.',
      coalesce(email_conflicts, 'none'),
      coalesce(phone_conflicts, 'none')
    );
  end if;

  execute 'create unique index if not exists join_requests_email_normalized_uidx on public.join_requests ((lower(btrim(email))))';
  execute $index$create unique index if not exists join_requests_phone_normalized_uidx on public.join_requests ((regexp_replace(phone, '[^0-9]', '', 'g')))$index$;
end
$$;
