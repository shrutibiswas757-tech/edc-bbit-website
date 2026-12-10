-- Restore the original showcase entry only if the project is missing its seed.
-- Keep an existing administrator-edited or unpublished record intact.
-- The name is required: startup_name_required rejects published startup rows
-- (ids not starting with '@') whose content lacks a non-empty "name".
insert into public.startup_directory(id,content,published)
values ('fsl','{"name":"FSL – Firewall Security Lab","slug":"fsl","successful":true,"featured":true,"background":{"small":"assets/startups/fsl-640.webp","smallWidth":640,"large":"assets/startups/fsl-1600.webp","width":1600,"height":900}}',true)
on conflict (id) do nothing;
