import { useRef, useState } from 'react';
import '../styles/faculty.css';
import { INITIAL_EDC_DATA } from '../data/edcData';
import { assetUrl } from '../lib/url';
import { ExternalLinkIcon, LinkedInIcon } from './Icons';

export default function FacultySection() {
  const faculty = INITIAL_EDC_DATA.facultyLeadership;

  const [selectedId, setSelectedId] = useState(faculty[0]?.id);
  const cards = useRef([]);
  const member = faculty.find(person => person.id === selectedId) ?? faculty[0];

  function navigate(event, index) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    cards.current[(index + step + faculty.length) % faculty.length]?.focus();
  }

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
            {faculty.map((person, index) => (
              <button
                type="button"
                key={person.id}
                className="faculty-portrait"
                aria-label={person.name + ', ' + person.role}
                aria-pressed={member.id === person.id}
                data-person={person.id}
                ref={node => { cards.current[index] = node; }}
                onKeyDown={event => navigate(event, index)}
                aria-controls="faculty-details"
                onClick={() => setSelectedId(person.id)}
              >
                <img src={assetUrl(person.image)} alt={person.name} loading="lazy" decoding="async" />
                <span className="faculty-caption">
                  <span><strong>{person.name}</strong><small>{person.role}</small></span>
                </span>
              </button>
            ))}
          </div>
          {member && (
            <div id="faculty-details" aria-live="polite" aria-atomic="true">
              <div key={member.id} className={'faculty-detail ' + member.cardClass}>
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
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
