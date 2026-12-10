import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/url';
import { LinkedInIcon, MailIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <h4>
              <img
                className="footer-bbit-logo"
                src={assetUrl('assets/images/bbit-logo.png')}
                alt="BBIT logo"
                width="38"
                height="38"
                loading="lazy"
                decoding="async"
              />
              <img
                className="footer-edc-logo"
                src={assetUrl('assets/images/edc-cell-logo.jpg')}
                alt="EDC Cell BBIT logo"
                width="42"
                height="42"
                loading="lazy"
                decoding="async"
              />
              EDC <span>BBIT</span>
            </h4>
            <p>
              Entrepreneurship Development Cell at Budge Budge Institute of Technology, Kolkata.
              Guided by President Ashok Shaw Sir and Convener Yusuf Alam. Cultivating the next
              generation of founders.
            </p>
            <div className="footer-social-links">
              <a
                href="https://www.linkedin.com/company/ed-cell-bbit/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-btn"
                aria-label="EDC BBIT LinkedIn"
              >
                <LinkedInIcon size={16} />
              </a>
              <a
                href="mailto:edc.bbit.official@gmail.com"
                className="social-icon-btn"
                aria-label="Email EDC BBIT"
              >
                <MailIcon size={16} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h5>Quick Links</h5>
            <ul className="footer-links-list">
              <li><a href="#about">About EDC</a></li>
              <li><a href="#faculty">Faculty Leadership</a></li>
              <li><a href="#initiatives">Our Initiatives</a></li>
              <li><a href="#events">Flagship Hackathons</a></li>
              <li><a href="#team">Core Committee</a></li>
              <li><Link to="/alumni">Alumni &amp; Former Members</Link></li>
              <li><Link to="/startups">Entrepreneurship &amp; Startups</Link></li>
              <li><a href="#join">Student Membership</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Partner Bodies</h5>
            <ul className="footer-links-list">
              <li>
                <a href="https://bbit.edu.in" target="_blank" rel="noopener noreferrer">
                  BBIT Kolkata
                </a>
              </li>
              <li><a href="#about">BBIT R&amp;D Cell</a></li>
              <li><a href="#about">Institution&apos;s Innovation Council</a></li>
              <li><a href="#about">Coders&apos; Club BBIT</a></li>
              <li><a href="#about">GDGC BBIT</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Administration</h5>
            <p className="footer-admin-copy">
              Authorized administrators can manage website content from the secure portal.
            </p>
            <Link to="/admin" className="btn btn-outline btn-sm">
              Admin Portal
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© 2026 Entrepreneurship Development Cell (EDC), BBIT. All Rights Reserved.</div>
        </div>
      </div>
    </footer>
  );
}
