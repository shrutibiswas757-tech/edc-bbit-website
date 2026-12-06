import { LinkedInIcon, MailIcon } from './Icons';

export default function ContactSection() {
  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="contact-card-box">
          <div className="contact-info-col">
            <span className="section-tag">Get in Touch</span>
            <h3>
              Connect with <span className="text-gradient">EDC BBIT</span>
            </h3>
            <p>
              Have questions about joining, organizing partnerships, or startup incubation? Reach
              out to our student coordinators or connect with our official social channels.
            </p>

            <ul className="contact-details-list">
              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="contact-detail-text">
                  <h6>College Address</h6>
                  <span>
                    Budge Budge Institute of Technology (BBIT), Nischintapur, Budge Budge, Kolkata,
                    West Bengal 700137
                  </span>
                </div>
              </li>

              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <LinkedInIcon size={20} />
                </div>
                <div className="contact-detail-text">
                  <h6>Official LinkedIn</h6>
                  <a
                    href="https://www.linkedin.com/company/ed-cell-bbit/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    linkedin.com/company/ed-cell-bbit/
                  </a>
                </div>
              </li>

              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <MailIcon size={20} />
                </div>
                <div className="contact-detail-text">
                  <h6>Email Inquiry</h6>
                  <a href="mailto:edc.bbit.official@gmail.com">edc.bbit.official@gmail.com</a>
                </div>
              </li>
            </ul>
          </div>

          <div className="contact-action-box">
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #2563eb, #0a66c2)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.2rem',
                boxShadow: '0 10px 25px rgba(37, 99, 235, 0.25)',
              }}
            >
              <LinkedInIcon size={28} />
            </div>

            <h4>Follow Us on LinkedIn</h4>
            <p>
              Stay updated with our latest hackathon announcements, speaker sessions, competition
              results, and workshop schedules.
            </p>

            <a
              href="https://www.linkedin.com/company/ed-cell-bbit/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '0.8rem' }}
            >
              <LinkedInIcon size={18} />
              <span>Visit Official LinkedIn Page</span>
            </a>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              Over 350+ student and alumni connections
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}