import { useRef } from 'react';
import DirectoryPanel from './DirectoryPanel';
import { useRowEntrance } from './useRowEntrance';
import profiles from '../data/speakerProfiles.json';

// When the admin portal has published a speaker list it replaces the curated JSON profiles.
export default function SpeakersPanel({ events, speakers }) {
  const panel = useRef(null);
  const source = Array.isArray(speakers) ? speakers : profiles;
  const people = new Map(
    source.filter(person => person?.name?.trim()).map(person => [person.name.trim().toLowerCase(), person])
  );
  for (const event of events) {
    for (const person of [event.speaker, ...(event.speakers || [])]) {
      if (!person?.name?.trim()) continue;
      const key = person.name.trim().toLowerCase();
      if (!people.has(key)) {
        people.set(key, { ...person, badge: 'Speaker', event: [event.title, event.date].filter(Boolean).join(' · ') });
      }
    }
  }

  useRowEntrance(panel, 'li', events, speakers);

  return (
    <DirectoryPanel
      panelRef={panel}
      headingId="our-speakers-title"
      title="Our Speakers"
      icon={
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M6 10v1a6 6 0 0 0 12 0v-1M12 17v4m-3 0h6" />
        </svg>
      }
      entries={Array.from(people.values(), person => ({
        ...person,
        details: <>
          <p>{person.role}</p>
          <p>{person.event || 'Event details to be confirmed.'}</p>
          {person.bio && <p>{person.bio}</p>}
        </>,
      }))}
    />
  );
}
