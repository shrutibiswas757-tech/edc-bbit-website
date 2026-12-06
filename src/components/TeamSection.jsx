import { useMemo, useState } from 'react';
import { CORE_MEMBER_BIO_OVERRIDES } from '../data/edcData';
import { isFormerMember, isPastVolunteerMember } from '../lib/supabase';
import { getInitials, getSafeUrl } from '../lib/url';
import { GitHubIcon, LinkedInIcon, StarIcon } from './Icons';

function MemberAvatar({ member }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = getSafeUrl(member.photo, true);
  const photoClass = /^[a-zA-Z0-9 _-]*$/.test(member.photoClass || '') ? member.photoClass || '' : '';
  const initials = member.initials || getInitials(member.name);

  return (
    <div
      className="member-avatar"
      style={
        photoUrl && !imgFailed
          ? undefined
          : { background: member.avatarBg || 'linear-gradient(135deg, #18181b, #000000)' }
      }
    >
      {photoUrl && !imgFailed ? (
        <img
          src={photoUrl}
          alt={member.name}
          className={photoClass}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function isCoreMember(member) {
  return (
    member.name === 'Shruti Biswas' ||
    Boolean(member.designation && member.designation.toLowerCase().includes('core')) ||
    Boolean(member.role && member.role.toLowerCase().includes('core')) ||
    Boolean(member.category && member.category.toLowerCase().includes('core'))
  );
}

function isVolunteerMember(member) {
  return (
    Boolean(member.designation && member.designation.toLowerCase().includes('volunteer')) ||
    Boolean(member.role && member.role.toLowerCase().includes('volunteer')) ||
    Boolean(member.category && member.category.toLowerCase().includes('volunteer'))
  );
}

export default function TeamSection({ members = [], onResetFilters }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const currentMembers = useMemo(
    () => members.filter((m) => !isPastVolunteerMember(m) && !isFormerMember(m)),
    [members]
  );

  const counts = useMemo(
    () => ({
      all: currentMembers.length,
      core: currentMembers.filter(isCoreMember).length,
      volunteer: currentMembers.filter(isVolunteerMember).length,
    }),
    [currentMembers]
  );

  const filtered = useMemo(() => {
    const filter = activeFilter.toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const list = currentMembers.filter((member) => {
      let matchesFilter = false;
      if (filter === 'all') {
        matchesFilter = true;
      } else if (filter === 'core') {
        matchesFilter = isCoreMember(member);
      } else if (filter === 'volunteer') {
        matchesFilter = isVolunteerMember(member);
      } else if (filter === '4th' || filter === '3rd' || filter === '2nd') {
        matchesFilter = Boolean(member.year && member.year.toLowerCase().includes(filter));
      } else {
        matchesFilter =
          Boolean(member.category && member.category.toLowerCase().includes(filter)) ||
          Boolean(member.role && member.role.toLowerCase().includes(filter));
      }

      const matchesSearch =
        !query ||
        member.name.toLowerCase().includes(query) ||
        (member.role && member.role.toLowerCase().includes(query)) ||
        (member.designation && member.designation.toLowerCase().includes(query)) ||
        (member.contact && member.contact.toLowerCase().includes(query)) ||
        (member.year && member.year.toLowerCase().includes(query)) ||
        (member.department && member.department.toLowerCase().includes(query)) ||
        (member.skills && member.skills.some((s) => s.toLowerCase().includes(query)));

      return matchesFilter && matchesSearch;
    });

    // Keep Shruti Biswas placed immediately after Avinaba Mitra when both are visible
    const shrutiIndex = list.findIndex((m) => m.name === 'Shruti Biswas');
    const avinabaIndex = list.findIndex((m) => m.name === 'Avinaba Mitra');
    if (shrutiIndex >= 0 && avinabaIndex >= 0 && shrutiIndex !== avinabaIndex + 1) {
      const copy = [...list];
      const [shruti] = copy.splice(shrutiIndex, 1);
      const updatedAvinabaIndex = copy.findIndex((m) => m.name === 'Avinaba Mitra');
      copy.splice(updatedAvinabaIndex + 1, 0, shruti);
      return copy;
    }

    return list;
  }, [currentMembers, activeFilter, searchQuery]);

  const filterButtons = [
    { key: 'all', label: `All Members (${counts.all})` },
    { key: 'core', label: `Core Members (${counts.core})` },
    { key: 'volunteer', label: `Volunteers (${counts.volunteer})` },
    { key: '4th', label: '4th Year' },
    { key: '3rd', label: '3rd Year' },
    { key: '2nd', label: '2nd Year' },
  ];

  const handleReset = () => {
    setActiveFilter('all');
    setSearchQuery('');
    onResetFilters?.();
  };

  return (
    <section id="team" className="team-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Core Committee</span>
          <h2 className="section-title">
            Meet Our <span className="text-gradient">Core Members &amp; Organizers</span>
          </h2>
          <p className="section-desc">
            The student leaders, organizers, and developers driving EDC BBIT forward. Core members
            can register or update their position directly.
          </p>
        </div>

        <div className="team-controls-bar">
          <div className="filter-pills-group" role="tablist" aria-label="Team member categories">
            {filterButtons.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`filter-btn${activeFilter === key ? ' active' : ''}`}
                onClick={() => setActiveFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="team-actions-right">
            <div className="search-input-wrapper">
              <svg
                className="search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                id="team-search-input"
                placeholder="Search by name, role, skill..."
                aria-label="Search team members"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div id="team-grid" className="team-grid" aria-live="polite">
          {filtered.length === 0 ? (
            <div
              className="glass-panel"
              style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}
            >
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '1rem' }}>
                No team members found matching your search.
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
              const isShruti = member.name === 'Shruti Biswas';
              const displayRole = isShruti
                ? 'Lead Developer'
                : member.role || member.designation || 'Member';
              const isDevHighlight =
                isShruti || Boolean(member.role && member.role.toLowerCase().includes('developer'));
              const isCore = isCoreMember(member);
              const roleText = [displayRole, member.designation, member.category]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
              const rolePriorityClass = /\b(president|convener|director|founder|patron|chair)\b/.test(
                roleText
              )
                ? 'role-priority-leadership'
                : /\b(lead|developer|organizer|manager|coordinator)\b/.test(roleText)
                  ? 'role-priority-lead'
                  : isCore
                    ? 'role-priority-core'
                    : /\bvolunteer\b/.test(roleText)
                      ? 'role-priority-volunteer'
                      : 'role-priority-member';

              const linkedInUrl = getSafeUrl(member.linkedin);
              const githubUrl = getSafeUrl(member.github);
              const bio =
                CORE_MEMBER_BIO_OVERRIDES[member.name] ||
                member.bio ||
                'Active team member facilitating student innovation, hackathons, and operations at EDC BBIT.';

              return (
                <div
                  key={member.id || member.name}
                  className={`team-card glass-panel ${rolePriorityClass}${
                    isDevHighlight ? ' featured-developer' : ''
                  }`}
                >
                  {isDevHighlight ? (
                    <div className="featured-ribbon">
                      <StarIcon size={14} />
                      Lead Developer
                    </div>
                  ) : isCore ? (
                    <div className="member-role-badge">
                      <StarIcon size={14} />
                      Core Member
                    </div>
                  ) : (
                    <div className="member-role-badge volunteer-badge">Volunteer</div>
                  )}

                  <div className="member-header">
                    <MemberAvatar member={member} />
                    <div className="member-title-info">
                      <h4 className="member-name">{member.name}</h4>
                      <span className="member-role">{displayRole}</span>
                      <span className="member-dept">
                        {member.department || 'BBIT'}{' '}
                        {member.year && (
                          <>
                            • <strong>{member.year}</strong>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <p className="member-bio">{bio}</p>

                  <div className="member-skills-list">
                    {(member.skills || []).map((skill) => (
                      <span key={skill} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="member-card-footer">
                    <div className="member-contact-wrap">
                      {member.contact ? (
                        <a
                          href={`tel:+91${member.contact}`}
                          className="member-contact-pill"
                          title={`Call ${member.name}`}
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                          +91 {member.contact}
                        </a>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-dim)',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                          }}
                        >
                          {member.designation || 'Member'}
                        </span>
                      )}
                    </div>
                    <div className="member-socials">
                      {linkedInUrl && (
                        <a
                          href={linkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="social-icon-btn"
                          title="LinkedIn Profile"
                          aria-label="LinkedIn Profile"
                        >
                          <LinkedInIcon size={16} />
                        </a>
                      )}
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="social-icon-btn"
                          title="GitHub"
                          aria-label="GitHub Profile"
                        >
                          <GitHubIcon size={16} />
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
          <button
            id="reset-team-btn"
            type="button"
            className="btn btn-outline btn-sm"
            style={{ fontSize: '0.8rem', opacity: 0.85 }}
            onClick={handleReset}
          >
            Reset Directory to Defaults
          </button>
        </div>
      </div>
    </section>
  );
}
