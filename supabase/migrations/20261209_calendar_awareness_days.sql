begin;

alter table public.calendar_events
  add column if not exists repeat_yearly boolean not null default false;

insert into public.calendar_events
  (id, title, start_date, start_time, end_date, end_time, venue, description, category, published, repeat_yearly)
select 'awareness-' || event_day::text, event_title, event_day, time '00:00',
       event_day, time '23:59:59', '', details, 'Awareness day', true, false
from (values
  (date '2027-03-04', 'World Engineering Day for Sustainable Development', 'Observed on March 4 to highlight the role of engineering in sustainable development.'),
  (date '2027-04-21', 'World Creativity and Innovation Day', 'Observed on April 21 to encourage creative thinking and innovation.'),
  (date '2027-04-22', 'International Girls in ICT Day', 'Observed on the fourth Thursday of April to encourage girls and young women to pursue careers in technology.'),
  (date '2027-05-11', 'National Technology Day', 'Observed in India on May 11 to celebrate achievements in science and technology.'),
  (date '2027-06-23', 'International Women in Engineering Day', 'Observed on June 23 to celebrate women in engineering and encourage girls to join the field.'),
  (date '2027-07-16', 'Artificial Intelligence Appreciation Day', 'Observed on July 16 to recognise the impact of artificial intelligence.')
) as seed(event_day, event_title, details)
where not exists (
  select 1 from public.calendar_events e
  where e.start_date = event_day and lower(trim(e.title)) = lower(event_title)
)
on conflict (id) do nothing;

commit;
