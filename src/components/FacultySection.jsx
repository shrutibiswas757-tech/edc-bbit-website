import { INITIAL_EDC_DATA } from '../data/edcData';
import { assetUrl } from '../lib/url';
import { ExternalLinkIcon, LinkedInIcon } from './Icons';

export default function FacultySection() {
  const faculty = INITIAL_EDC_DATA.facultyLeadership;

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

        <div className="faculty-grid">
          {faculty.map((member) => (
            <div key={member.id} className={`faculty-card ${member.cardClass}`}>
              <div className="faculty-badge-top">{member.badge}</div>
              <div className="faculty-header">
                <div className="faculty-avatar">
                  <img
                    src={assetUrl(member.image)}
                    alt={member.name}
                    className="faculty-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="faculty-meta">
                  <h3 className="faculty-name">{member.name}</h3>
                  <span className="faculty-title">{member.designation}</span>
                  <span className="faculty-dept">{member.department}</span>
                </div>
              </div>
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
          ))}
        </div>
      </div>
    </section>
  );
}
