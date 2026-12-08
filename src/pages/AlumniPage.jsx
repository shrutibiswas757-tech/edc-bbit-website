import AmbientBackground from '../components/AmbientBackground';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALUMNI_ACTIVITIES, LEGACY_ALUMNI_ARCHIVE } from '../data/edcData';
import { isFormerCoreMember, normalizeTeamRoster } from '../data/teamRoster';
import { loadContent } from '../lib/supabase';
import { getInitials, getSafeUrl } from '../lib/url';
import '../styles/alumni.css';

function FormerAvatar({ member }) {
  const [failed, setFailed] = useState(false);
  const photo = getSafeUrl(member.photo, true);

  return (
    <div className="avatar" aria-hidden="true">
      {photo && !failed ? (
        <img src={photo} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        getInitials(member.name || 'EDC')
      )}
    </div>
  );
}

export default function AlumniPage() {
  const [formerMembers, setFormerMembers] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.body.className = 'alumni-page';
    document.title = 'EDC BBIT — Alumni & Former Members';
    return () => {
      document.body.className = '';
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const content = await loadContent();
        if (!active) return;
        const list = Array.isArray(content.members) ? content.members : [];
        setFormerMembers(
          normalizeTeamRoster(list).filter(isFormerCoreMember)
        );
      } catch (error) {
        console.error('Could not load former EDC members:', error);
        if (active) {
          setErrorMessage('Former members could not be loaded. Please try again later.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <AmbientBackground />
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/">
            EDC <span>BBIT</span>
          </Link>
          <Link className="back-link" to="/#team">
            ← Back to current team
          </Link>
        </div>
      </header>

      <main>
        <div className="hero">
          <span className="eyebrow">Our EDC legacy</span>
          <h1>Alumni &amp; Former Members</h1>
          <p>
            Remembering the student leaders who helped build the Entrepreneurship Development Cell
            community at BBIT.
          </p>
        </div>

        {(formerMembers.length > 0 || errorMessage) && (
          <section id="recent-former-section" aria-labelledby="recent-former-title">
            <div className="section-heading">
              <h2 id="recent-former-title">Former EDC Core Members</h2>
              <p>
                Core members are added here by an administrator after their passing out is
                confirmed.
              </p>
            </div>
            {formerMembers.length > 0 && (
              <div id="recent-former-grid" className="member-grid" aria-live="polite">
                {formerMembers.map((member) => (
                  <article key={member.id || member.name} className="member-card">
                    <FormerAvatar member={member} />
                    <h3>{member.name || 'EDC Member'}</h3>
                    <span className="role">
                      {member.badge ||
                        (member.name === 'Shruti Biswas'
                          ? 'Former Lead Developer'
                          : 'Former Core Member')}
                    </span>
                    <p className="former-member-role">
                      {member.role || member.designation || 'Core Member'}
                    </p>
                    <span className="term">
                      Former member since {member.formerMemberSince || 'graduation'}
                    </span>
                  </article>
                ))}
              </div>
            )}
            {errorMessage && (
              <p id="recent-former-message" className="note" role="status">
                {errorMessage}
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="alumni-title">
          <div className="section-heading">
            <h2 id="alumni-title">Former committee members</h2>
            <p>Roles and academic years are transcribed from the former members page linked below.</p>
          </div>
          <div className="member-grid">
            {LEGACY_ALUMNI_ARCHIVE.map((person) => (
              <article key={person.name} className="member-card">
                <div className="avatar" aria-hidden="true">
                  {person.initials}
                </div>
                <h3>{person.name}</h3>
                <span className="role">{person.role}</span>
                <span className="term">{person.term}</span>
              </article>
            ))}
          </div>
          <p className="note">
            This archive reflects the names and roles available on the referenced page. If you have
            an official roster with additional alumni or corrected terms, those can be added here.
          </p>
        </section>

        <section aria-labelledby="activities-title">
          <div className="section-heading">
            <h2 id="activities-title">What EDC does</h2>
            <p>
              Activities that help students explore ideas, learn entrepreneurial skills, and connect
              with the startup ecosystem.
            </p>
          </div>
          <div className="activity-grid">
            {ALUMNI_ACTIVITIES.map((act) => (
              <article key={act.title} className="activity-card">
                <h3>{act.title}</h3>
                <p>{act.desc}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer>
        Source for the former member roster:{' '}
        <a
          href="https://abvicky.github.io/EDC-BBIT/members.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          EDC BBIT former members page
        </a>
        . Activity summaries are paraphrased from the reference material and presented as a general
        overview.
      </footer>
    </>
  );
}
