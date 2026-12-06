import { assetUrl } from '../lib/url';

export default function AboutSection({ homepage }) {
  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">About The Cell</span>
          <h2 className="section-title">
            What is <span className="text-gradient">EDC BBIT</span>?
          </h2>
          <p className="section-desc">
            The beating heart of campus innovation, technology translation, and student
            entrepreneurship at Budge Budge Institute of Technology.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-narrative">
            <h3 id="about-title">{homepage.aboutTitle}</h3>
            <p id="about-description">{homepage.aboutDescription}</p>
            <p>
              We firmly believe that engineering brilliance shouldn&apos;t stop at theoretical exams
              or campus placements alone. EDC acts as the bridge connecting visionary student ideas
              with business mentoring, prototype funding, and venture development.
            </p>
            <div className="motto-banner">
              <div className="icon">🚀</div>
              <div>
                <div className="motto-text">Our Core Philosophy</div>
                <div className="motto-sub">
                  &quot;Encouraging engineering students to evolve from employment seekers to bold
                  employment generators.&quot;
                </div>
              </div>
            </div>

            <ul className="about-highlights-list">
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>
                  Institutional ecosystem backed by <strong>BBIT R&amp;D Cell</strong> and the{' '}
                  <strong>Institution&apos;s Innovation Council (IIC)</strong>.
                </span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>
                  Collaborative synergy with student tech bodies like{' '}
                  <strong>Coders&apos; Club BBIT</strong> and <strong>GDGC on Campus</strong>.
                </span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>
                  Open to all academic years and engineering branches—from Computer Science &amp; AI
                  to Electrical, Mechanical, and Civil.
                </span>
              </li>
            </ul>

            <div className="collaboration-pills">
              <span className="collab-pill">🏛️ BBIT Kolkata</span>
              <span className="collab-pill">🔬 R&amp;D Cell</span>
              <span className="collab-pill">💡 IIC Ministry of Education</span>
              <span className="collab-pill">💻 Coders&apos; Club</span>
              <span className="collab-pill">🌐 GDGC on Campus</span>
            </div>
          </div>

          <div className="about-card-stack">
            <div className="feature-box">
              <h4>🎯 Our Vision</h4>
              <p>
                To establish BBIT as a premier regional hub for student-led technological ventures,
                patents, and sustainable commercial startups that solve real-world problems.
              </p>
            </div>
            <div className="feature-box">
              <h4>⚡ Our Mission</h4>
              <p>
                Provide students with access to industry mentors, pitch competitions, seed grants,
                legal advisory, and collaborative hackathons that accelerate early-stage prototypes.
              </p>
            </div>
            <div className="feature-box">
              <h4>🤝 Our Culture</h4>
              <p>
                An open, interdisciplinary student community where coders, designers, organizers, and
                managers join forces to build high-impact products.
              </p>
            </div>
          </div>

          <div className="about-campus-gallery" aria-label="BBIT student activities">
            <figure className="about-campus-photo about-campus-photo-gate">
              <img
                src={assetUrl('assets/images/about-campus-gate.jpg.jpeg')}
                alt="Main entrance gate of Budge Budge Institute of Technology"
                loading="lazy"
                decoding="async"
              />
              <figcaption>BBIT Main Entrance</figcaption>
            </figure>
            <figure className="about-campus-photo about-campus-photo-event">
              <img
                src={assetUrl('assets/images/about-event-lab.jpg.jpg')}
                alt="Students working in the BBIT computer laboratory"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Computer Laboratory</figcaption>
            </figure>
            <figure className="about-campus-photo about-campus-photo-community">
              <img
                src={assetUrl('assets/images/about-event-audience.jpg.jpg')}
                alt="Students attending a campus event at BBIT"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Campus Event</figcaption>
            </figure>
            <figure className="about-campus-photo about-campus-photo-aerial">
              <img
                src={assetUrl('assets/images/about-campus-aerial.jpg.jpeg')}
                alt="Aerial view of the BBIT campus grounds and academic buildings"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Campus Grounds</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
