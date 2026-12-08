import { useRef, useState } from 'react';
import { INITIAL_EDC_DATA } from '../data/edcData';
import { getInitials, getSafeUrl } from '../lib/url';
import DirectoryPanel from './DirectoryPanel';
import { GitHubIcon, LinkedInIcon } from './Icons';
import { useRowEntrance } from './useRowEntrance';
import '../styles/team-roster.css';

const core = [
  ['Rajib Karmakar', '4th', 'CSE'], ['Supravat Paul', '4th', 'CSE'],
  ['Tirtha Shankar Khan', '4th', 'CSE'], ['Avinaba Mitra', '3rd', 'CSE'],
  ['Arva Jatin', '3rd', 'CSE'], ['Ankur Pal', '3rd', 'CSE'],
  ['Kuntal Mondal', '3rd', 'ME'], ['Khushi Kumari', '3rd', 'CSE'],
  ['Abhinav S', '3rd', 'CSE'], ['Alka Jha', '3rd', 'CSE'],
  ['Navneet Singh', '3rd', 'CSE'], ['Aritroy Kundu', '3rd', 'CSE'],
];
const volunteers = [
  ['Surojit Roy', '3rd', 'CSE'],
  ['Shadma Yunus', '3rd', 'CSE'],
  ['Akash Roy', '3rd', 'CSE'],
  ['Rittik Singh', '3rd', 'CSE'],
  ['Kaustav Nath', '3rd', 'CSE'],
  ['Sudip Pal', '2nd', 'CSE'],
  ['Avnish Kumar', '2nd', 'CS'],
  ['Nitika Kumari', '2nd', 'CS'],
  ['Khushi Srivastav', '2nd', 'CS'],
  ['Anushree Jana', '2nd', 'CS'],
  ['Rahul Mondal', '2nd', 'CS'],
];

function Portrait({ member }) {
  const [failed, setFailed] = useState('');
  const src = getSafeUrl(member.photo, true);
  return src && src !== failed
    ? <img className="roster-portrait" src={src} loading="lazy" decoding="async" alt="" onError={() => setFailed(src)} />
    : <span className="roster-portrait roster-initials" aria-hidden="true">{getInitials(member.name)}</span>;
}

export default function TeamSection({ members = [] }) {
  const [paused, setPaused] = useState(false);
  const volunteerPanel = useRef(null);
  useRowEntrance(volunteerPanel, 'li');
  const [selectedCard, setSelectedCard] = useState(null);
  const profiles = new Map();
  for (const member of [...INITIAL_EDC_DATA.coreMembers, ...members]) {
    const key = member.name?.trim().toLowerCase().replace(/^supravat pal$/, 'supravat paul');
    profiles.set(key, { ...profiles.get(key), ...member });
  }
  const developer = profiles.get('shruti biswas');
  const students = members.filter(member => member.category?.trim().toLowerCase() === 'approved member');

  return (
    <section id="team" className="team-section">
      <div className="container team-roster">
        <div className="section-header"><h2 className="section-title">Our <span className="text-gradient">Team</span></h2></div>
        <section className="roster-panel" aria-labelledby="core-members-heading">
          <div className="roster-heading">
            <h3 id="core-members-heading">Core Members</h3>
            <button
              className="roster-pause"
              type="button"
              aria-controls="core-member-ribbon"
              onClick={() => {
                setSelectedCard(null);
                setPaused(value => !value);
              }}
            >
              {paused ? 'Resume ribbon' : 'Pause ribbon'}
            </button>
          </div>
          <div id="core-member-ribbon" className="marquee-container" data-paused={paused} tabIndex={0} role="region" aria-label="Core member ribbon">
            <div className="marquee-track">
              {[0, 1].map(copy => (
                <ul className="roster-run" key={copy} aria-hidden={copy === 1 || undefined}>
                  {core.map(([name, year, department]) => (
                    <li
                      className="roster-card"
                      key={name}
                      data-selected={selectedCard === name || undefined}
                      onClick={() => {
                        if (!window.matchMedia('(hover: none)').matches) return;
                        const next = selectedCard === name ? null : name;
                        setSelectedCard(next);
                        setPaused(Boolean(next));
                      }}
                    >
                      <Portrait member={profiles.get(name.toLowerCase()) || { name }} />
                      {name === 'Rajib Karmakar' && <span className="roster-lead">Lead</span>}
                      <strong>{name}</strong><small>{year} year · {department}</small>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
        <div className="roster-side-panels">
          <section className="roster-panel" aria-labelledby="developer-heading">
            <h3 id="developer-heading">Website Developer</h3>
            <article className="roster-developer">
              <Portrait member={developer} />
              <div>
                <span className="developer-role">Developer Lead</span>
                <h4>Shruti Biswas</h4><small>2nd year · CSE</small>
                <div className="developer-links">
                  {[[developer.linkedin, 'LinkedIn', LinkedInIcon], [developer.github, 'GitHub', GitHubIcon]].map(([url, label, Icon]) => {
                    const href = getSafeUrl(url);
                    return href && <a key={label} href={href} target="_blank" rel="noopener noreferrer"><Icon size={16} />{label}</a>;
                  })}
                </div>
              </div>
            </article>
          </section>
          <DirectoryPanel
            panelRef={volunteerPanel}
            headingId="volunteers-heading"
            title="Volunteers"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="9" cy="7" r="3" />
                <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m5 10v-2a6 6 0 0 0-4-5.7" />
              </svg>
            }
            entries={volunteers.map(([name, year, department]) => ({
              name,
              image: getSafeUrl(profiles.get(name.toLowerCase())?.photo, true),
              badge: 'Volunteer',
              details: <p>{year} year · {department}</p>,
            }))}
          />
        </div>
        {students.length > 0 && <details className="approved-directory"><summary>Approved student members ({students.length})</summary>
          <ul>{students.map(person => <li key={person.id}>{person.name} · {person.year} · {person.department}</li>)}</ul>
        </details>}
      </div>
    </section>
  );
}
