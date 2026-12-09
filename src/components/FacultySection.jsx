import { useEffect, useRef, useState } from 'react';
import '../styles/faculty.css';
import { INITIAL_EDC_DATA } from '../data/edcData';
import { assetUrl } from '../lib/url';
import { ExternalLinkIcon, LinkedInIcon } from './Icons';

export default function FacultySection() {
  const faculty = INITIAL_EDC_DATA.facultyLeadership;

  const [member, setMember] = useState(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);

  function closePanel() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const onKey = event => {
      if (event.key === 'Escape') closePanel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <section id="faculty" className="faculty-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Cell Leadership</span>
          <h2 className="section-title">
            Faculty <span className="text-gradient">Mentorship &amp; Leadership</span>
          </h2>
          <p className="section-desc">
            Guided by visionary academic leadership steering innovation, incubation, and student
            venture creation at Budge Budge Institute of Technology.
          </p>
        </div>

        <div className="faculty-duo" data-many={faculty.length > 2}>
          <div className="faculty-portraits">
            {faculty.map(person => (
              <button
                type="button"
                key={person.id}
                className="faculty-portrait"
                aria-label={person.name + ', ' + person.role}
                aria-expanded={open && member?.id === person.id}
                aria-controls="faculty-details"
                onClick={event => {
                  trigger.current = event.currentTarget;
                  setOpen(!open || member?.id !== person.id);
                  setMember(person);
                }}
              >
                <img src={assetUrl(person.image)} alt={person.name} loading="lazy" decoding="async" />
                <span className="faculty-caption">
                  <span><strong>{person.name}</strong><small>{person.role}</small></span>
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </button>
            ))}
          </div>
          <div id="faculty-details" data-open={open} aria-live="polite" aria-atomic="true" inert={!open}>
            <div className="faculty-clip">
              {member && (
                <div className={'faculty-detail ' + member.cardClass}>
                  <button className="faculty-dismiss" type="button" aria-label="Close faculty details" onClick={closePanel}>?</button>
                  <span className="faculty-badge-top">{member.badge}</span>
                  <h3>{member.name}</h3>
                  <div className="faculty-designation">{member.designation}</div>
                  <div className="faculty-dept">{member.department}</div>
                  <p className="faculty-bio">{member.bio}</p>
                  <div className="faculty-specializations">
                    {member.specialization.map((tag) => (
                      <span key={tag} className="spec-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="faculty-footer">
                    <span className="faculty-role-pill">{member.pill}</span>
                    <div className="member-socials">
                      <a
                        href={member.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-icon-btn"
                        title="Official BBIT Institution Profile"
                        aria-label="BBIT Profile"
                      >
                        <ExternalLinkIcon size={16} />
                      </a>
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-icon-btn"
                        title="EDC BBIT Official LinkedIn"
                        aria-label="LinkedIn"
                      >
                        <LinkedInIcon size={16} />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
