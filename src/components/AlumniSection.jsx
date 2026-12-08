import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isPastVolunteerMember } from '../lib/supabase';
import { getInitials, getSafeUrl } from '../lib/url';
import { ExternalLinkIcon, GitHubIcon, LinkedInIcon } from './Icons';

function AlumniAvatar({ member }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = getSafeUrl(member.photo, true);

  return (
    <div className="member-avatar">
      {photoUrl && !imgFailed ? (
        <img
          src={photoUrl}
          alt={member.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        getInitials(member.name)
      )}
    </div>
  );
}

export default function AlumniSection({ alumniMembers = [] }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const validAlumni = useMemo(
    () => alumniMembers.filter((m) => !isPastVolunteerMember(m)),
    [alumniMembers]
  );

  const counts = useMemo(
    () => ({
      all: validAlumni.length,
      governing: validAlumni.filter((m) => m.category?.includes('governing')).length,
      core: validAlumni.filter((m) => m.category?.includes('core')).length,
    }),
    [validAlumni]
  );

  const filtered = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return validAlumni.filter((member) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'governing' && member.category?.includes('governing')) ||
        (activeFilter === 'core' && member.category?.includes('core'));

      const matchesSearch =
        !query ||
        member.name.toLowerCase().includes(query) ||
        (member.role && member.role.toLowerCase().includes(query)) ||
        (member.designation && member.designation.toLowerCase().includes(query)) ||
        (member.department && member.department.toLowerCase().includes(query)) ||
        (member.skills && member.skills.some((s) => s.toLowerCase().includes(query)));

      return matchesFilter && matchesSearch;
    });
  }, [validAlumni, activeFilter, searchQuery]);

  return (
    <section id="alumni-section" className="alumni-sub-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Legacy &amp; Heritage</span>
          <h2 className="section-title">
            EDC <span className="text-gradient">Alumni &amp; Founding Pioneers</span>
          </h2>
          <p className="section-desc">
            Honoring the pioneering student leaders, founding committee heads, and governing patrons
            who established the entrepreneurial foundation at BBIT.
          </p>
        </div>

        <div className="alumni-controls-bar">
          <div className="filter-pills-group" role="tablist" aria-label="Alumni categories">
            <button
              type="button"
              className={`alumni-filter-btn${activeFilter === 'all' ? ' active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Pioneers ({counts.all})
            </button>
            <button
              type="button"
              className={`alumni-filter-btn${activeFilter === 'governing' ? ' active' : ''}`}
              onClick={() => setActiveFilter('governing')}
            >
              Governing Patron ({counts.governing})
            </button>
            <button
              type="button"
              className={`alumni-filter-btn${activeFilter === 'core' ? ' active' : ''}`}
              onClick={() => setActiveFilter('core')}
            >
              Former Core ({counts.core})
            </button>
          </div>

          <div className="team-actions-right">
            <div className="search-input-wrapper">
              <input
                type="search"
                id="alumni-search-input"
                placeholder="Search pioneer by name, role, dept..."
                aria-label="Search alumni"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div id="alumni-grid" className="alumni-grid">
          {filtered.length === 0 ? (
            <div
              className="glass-panel"
              style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}
            >
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '1rem' }}>
                No pioneers found matching your search.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </button>
            </div>
          ) : (
            filtered.map((member) => {
              const isPatron = Boolean(member.category?.includes('governing'));
              const isCore = Boolean(member.category?.includes('core'));
              const rolePriorityClass = isPatron
                ? 'role-priority-leadership'
                : isCore
                  ? 'role-priority-core'
                  : 'role-priority-member';

              return (
                <div
                  key={member.id || member.name}
                  className={`team-card glass-panel ${rolePriorityClass}${
                    isPatron ? ' featured-patron' : ''
                  }`}
                >
                  <div
                    className={`member-role-badge ${
                      isPatron ? 'patron-badge' : isCore ? 'alumni-core-badge' : 'volunteer-badge'
                    }`}
                  >
                    {member.badge || 'Pioneer'}
                  </div>

                  <div className="member-header">
                    <AlumniAvatar member={member} />
                    <div className="member-title-info">
                      <h4 className="member-name">{member.name}</h4>
                      <span className="member-role">{member.role}</span>
                      <span className="member-dept">{member.department || 'BBIT Alumni'}</span>
                    </div>
                  </div>

                  <p className="member-bio">
                    {member.bio ||
                      'Founding contributor who helped establish the entrepreneurial culture at EDC BBIT.'}
                  </p>

                  <div className="member-skills-list">
                    {(member.skills || []).map((skill) => (
                      <span key={skill} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="member-card-footer">
                    <div className="member-contact-wrap">
                      <span className="alumni-era-pill">
                        {member.formerMemberSince
                          ? `Former Member · ${member.formerMemberSince}`
                          : '🏛️ Founding Era'}
                      </span>
                    </div>
                    <div className="member-socials">
                      {member.linkedin && (
                        <a
                          href={getSafeUrl(member.linkedin)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="social-icon-btn"
                          title="LinkedIn Profile"
                          aria-label="LinkedIn"
                        >
                          <LinkedInIcon size={16} />
                        </a>
                      )}
                      {member.github && (
                        <a
                          href={getSafeUrl(member.github)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="social-icon-btn"
                          title="GitHub Profile"
                          aria-label="GitHub"
                        >
                          <GitHubIcon size={16} />
                        </a>
                      )}
                      {member.officialUrl && (
                        <a
                          href={getSafeUrl(member.officialUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="social-icon-btn"
                          title="Institution Profile"
                          aria-label="Official BBIT Profile"
                        >
                          <ExternalLinkIcon size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link to="/alumni" className="btn btn-outline btn-sm">
            View Full Alumni Archive →
          </Link>
        </div>
      </div>
    </section>
  );
}
