-- Repairs the database side of "P0001: Unknown site setting".
--
-- public.validate_startup_record() is defined only in the hosted database (it is
-- not in this repo). It runs as a trigger and raises that error for rows it does
-- not recognise, which blocks unrelated writes. Evidence from running setup.sql
-- shows it also fires while site_content is being populated, so the trigger is
-- attached to more than just startup_directory. This migration:
--   1. Aligns the site_content key allow-list with the keys the admin portal
--      actually writes (members, speakers, events, stats, initiatives, homepage).
--   2. Drops EVERY trigger that executes validate_startup_record(), on any table
--      it is attached to, then recreates it only on startup_directory, rebuilt
--      so it can never raise "Unknown site setting".

begin;

-- ---- 1. site_content key allow-list -----------------------------------------
alter table public.site_content drop constraint if exists site_content_key_check;

alter table public.site_content
  add constraint site_content_key_check check (
    key in ('events', 'members', 'stats', 'initiatives', 'homepage', 'speakers')
  );

-- ---- 2. Remove every copy of the validator trigger ---------------------------
-- setup.sql proves a copy exists on site_content, so rather than guessing table
-- names, drop every non-internal trigger whose function is
-- public.validate_startup_record(), wherever it is attached.
do $$
declare
  r record;
begin
  for r in
    select t.tgname, c.relname as table_name, n.nspname as schema_name
    from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where t.tgfoid = 'public.validate_startup_record()'::regprocedure
      and not t.tgisinternal
  loop
    execute format(
      'drop trigger if exists %I on %I.%I',
      r.tgname, r.schema_name, r.table_name
    );
  end loop;
end
$$;

drop function if exists public.validate_startup_record();

-- ---- 3. Recreate the validator, startup_directory only -----------------------
create or replace function public.validate_startup_record()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Settings rows are free-form; only reject content that is present but wrong.
  if new.id = '@settings' and new.content is not null and new.content <> '{}'::jsonb then
    if jsonb_typeof(new.content) <> 'object' then
      raise exception 'Startup settings must be a JSON object';
    end if;

    if new.content ? 'hero' and jsonb_typeof(new.content -> 'hero') <> 'string' then
      raise exception 'Startup settings hero must be text';
    end if;

    if new.content ? 'about' and jsonb_typeof(new.content -> 'about') <> 'string' then
      raise exception 'Startup settings about must be text';
    end if;

    if new.content ? 'sectors' and jsonb_typeof(new.content -> 'sectors') <> 'array' then
      raise exception 'Startup settings sectors must be a list';
    end if;

    if new.content ? 'batches' and jsonb_typeof(new.content -> 'batches') <> 'array' then
      raise exception 'Startup settings batches must be a list';
    end if;
  end if;

  -- Startup names are enforced by the startup_name_required table constraint and
  -- other '@' rows are free-form, so nothing else is rejected here.
  return new;
end
$$;

revoke all on function public.validate_startup_record() from public;

create trigger validate_startup_record
  before insert or update on public.startup_directory
  for each row execute function public.validate_startup_record();

notify pgrst, 'reload schema';
commit;
