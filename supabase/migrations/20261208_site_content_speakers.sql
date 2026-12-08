-- Allow the admin portal to publish the speaker directory alongside the other editable sections.
-- Speakers are stored as a JSON array under the 'speakers' key of site_content.
alter table public.site_content drop constraint if exists site_content_key_check;

alter table public.site_content
  add constraint site_content_key_check check (
    key in ('events', 'members', 'stats', 'initiatives', 'homepage', 'speakers')
  );

notify pgrst, 'reload schema';
