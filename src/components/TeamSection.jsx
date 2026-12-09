import { useRef, useState } from 'react';
import { DEFAULT_TEAM_ROSTER, memberStudy } from '../data/teamRoster';
import { isFormerMember } from '../lib/supabase';
import { getInitials, getSafeUrl } from '../lib/url';
import DirectoryPanel from './DirectoryPanel';
import { GitHubIcon, LinkedInIcon } from './Icons';
import { useRowEntrance } from './useRowEntrance';
import '../styles/team-roster.css';

function Portrait({ member }) {
  const [failed, setFailed] = useState('');
  const src = getSafeUrl(member.photo, true);
  return src && src !== failed
    ? <img className="roster-portrait" src={src} loading="lazy" decoding="async" alt="" onError={() => setFailed(src)} />
    : <span className="roster-portrait roster-initials" aria-hidden="true">{getInitials(member.name)}</span>;
}

export default function TeamSection({ members = DEFAULT_TEAM_ROSTER }) {
  const [paused, setPaused] = useState(false);
  const volunteerPanel = useRef(null);
  useRowEntrance(volunteerPanel, 'li', members);
  const [selectedCard, setSelectedCard] = useState(null);
  const current = members.filter(member => !isFormerMember(member));
  const core = current.filter(member => member.teamGroup === 'core' && !member.leadDeveloper);
  const volunteers = current.filter(member => member.teamGroup === 'volunteer');
  const developer = current.find(member => member.leadDeveloper);
  const students = members.filter(member => member.category?.trim().toLowerCase() === 'approved member');

  return (
    <section id="team" className="team-section">
      <div className="container team-roster">
        <div className="section-header">
          <h2 className="section-title">Our <span className="text-gradient">Team</span></h2>
          <p className="section-desc">
            Meet the students who organize EDC BBIT’s events, build this website, and volunteer
            at workshops and competitions across campus.
          </p>
        </div>
        {core.length > 0 && <section className="roster-panel" aria-labelledby="core-members-heading">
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
                  {core.map((member, index) => (
                    <li
                      className="roster-card"
                      key={member.id}
                      style={{ '--member-hue': (215 + index * 137.5) % 360 }}
                      data-selected={selectedCard === member.id || undefined}
                      onClick={() => {
                        if (!window.matchMedia('(hover: none)').matches) return;
                        const next = selectedCard === member.id ? null : member.id;
                        setSelectedCard(next);
                        setPaused(Boolean(next));
                      }}
                    >
                      <Portrait member={member} />
                      {member.teamLead && <span className="roster-lead">Lead</span>}
                      <strong>{member.name}</strong><small>{memberStudy(member)}</small>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>}
        <div className="roster-side-panels" data-has-developer={Boolean(developer)}>
          {developer && <section className="roster-panel" aria-labelledby="developer-heading">
            <h3 id="developer-heading">Website Developer</h3>
            <article className="roster-developer">
              <Portrait member={developer} />
              <div>
                <span className="developer-role">Developer Lead</span>
                <h4>{developer.name}</h4><small>{memberStudy(developer)}</small>
                <div className="developer-links">
                  {[[developer.linkedin, 'LinkedIn', LinkedInIcon], [developer.github, 'GitHub', GitHubIcon]].map(([url, label, Icon]) => {
                    const href = getSafeUrl(url);
                    return href && <a key={label} href={href} target="_blank" rel="noopener noreferrer"><Icon size={16} />{label}</a>;
                  })}
                </div>
              </div>
            </article>
          </section>}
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
            entries={volunteers.map(member => ({
              name: member.name,
              image: getSafeUrl(member.photo, true),
              badge: 'Volunteer',
              details: <p>{memberStudy(member)}</p>,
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
