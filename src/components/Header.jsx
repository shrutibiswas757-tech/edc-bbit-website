import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../lib/url';
import { LinkedInIcon } from './Icons';

const institutionLocation = 'Nishchintapur, Budge Budge, Kolkata, West Bengal - 700138';
const institutionContact = 'Contact: 033-24820676 / 8420123333 / 9007118943 / 9836888444 / 9230977199';

function InstitutionMarks() {
  return (
    <div
      className="institution-marks"
      aria-label="Institutional university, council and accreditation marks"
    >
      <div className="institution-mark">
        <img
          src={assetUrl('assets/images/MAKAUAT_LOGO-vykHIc64.webp')}
          alt="Maulana Abul Kalam Azad University of Technology"
          width="72"
          height="64"
        />
      </div>
      <div className="institution-mark">
        <img
          src={assetUrl('assets/images/goverment.webp')}
          alt="West Bengal State Council of Technical and Vocational Education and Skill Development"
          width="72"
          height="64"
        />
      </div>
      <div className="institution-mark">
        <img
          src={assetUrl('assets/images/NBA_LOGO-BY-rDZVZ.png')}
          alt="National Board of Accreditation"
          width="72"
          height="64"
        />
      </div>
      <div className="institution-mark">
        <img
          src={assetUrl('assets/images/NAAC_LOGO-BslajgpV.png')}
          alt="National Assessment and Accreditation Council"
          width="72"
          height="64"
        />
      </div>
    </div>
  );
}

export default function Header({ activeSection = 'home' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef(null);
  const hamburgerRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const header = headerRef.current;
    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty('--masthead-height', header.offsetHeight + 'px');
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    updateHeight();
    return () => {
      observer.disconnect();
      root.style.removeProperty('--masthead-height');
    };
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (drawer) {
      drawer.inert = !menuOpen;
    }
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1081px)');
    const resetMenu = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener('change', resetMenu);
    return () => desktop.removeEventListener('change', resetMenu);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header ref={headerRef} className="site-header">
      <div className="institution-masthead">
        <div className="institution-identity">
          <a
            className="institution-logo-link"
            href="https://www.bbit.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Budge Budge Institute of Technology official website"
          >
            <img
              className="institution-logo"
              src={assetUrl('assets/images/bbit-logo.png')}
              alt="Budge Budge Institute of Technology emblem"
              width="76"
              height="76"
            />
          </a>
          <div className="institution-copy">
            <strong className="institution-name">Budge Budge Institute of Technology</strong>
            <span className="institution-affiliation">
              Approved by AICTE, Govt. of India and affiliated to MAKAUT &amp; WBSCVTESD
            </span>
            <span className="institution-location">
              {institutionLocation}
            </span>
            <span className="institution-contact">
              {institutionContact}
            </span>
          </div>
        </div>
        <InstitutionMarks />
      </div>

      <div className="container nav-container">
        <a href="#home" className="brand-wrapper" aria-label="EDC BBIT Homepage">
          <span className="brand-logos-group">
            <img
              src={assetUrl('assets/images/edc-cell-logo.jpg')}
              alt="EDC logo"
              className="brand-logo cell-logo"
              width="68"
              height="42"
            />
          </span>
          <div className="brand-title-wrap">
            <span className="brand-name">
              EDC <span>BBIT</span>
            </span>
            <span className="brand-sub">Entrepreneurship Development Cell</span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <ul className="nav-links">
            <li>
              <a href="#home" className={`nav-link${activeSection === 'home' ? ' active' : ''}`}>
                Home
              </a>
            </li>
            <li className="nav-about-menu">
              <a
                href="#about"
                className={`nav-link nav-about-trigger${
                  ['about', 'edc-universe', 'initiatives', 'faq', 'contact'].includes(activeSection)
                    ? ' active'
                    : ''
                }`}
                aria-haspopup="true"
                aria-controls="about-submenu"
              >
                About EDC
                <svg
                  className="nav-chevron"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </a>
              <ul className="nav-submenu" id="about-submenu">
                <li><a href="#about">About the Cell</a></li>
                <li><a href="#edc-universe">Our Ecosystem</a></li>
                <li><a href="#initiatives">What We Do</a></li>
                <li><a href="#faq">FAQ</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </li>
            <li>
              <a
                href="#faculty"
                className={`nav-link${activeSection === 'faculty' ? ' active' : ''}`}
              >
                Faculty
              </a>
            </li>
            <li className="nav-event-menu">
              <a
                href="#events"
                className={`nav-link nav-event-trigger${
                  ['events', 'event-calendar'].includes(activeSection) ? ' active' : ''
                }`}
                aria-haspopup="true"
                aria-controls="events-submenu"
              >
                Events
                <svg
                  className="nav-chevron"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </a>
              <ul className="nav-submenu" id="events-submenu">
                <li><a href="#event-calendar">Event Calendar</a></li>
                <li><a href="#events">Events &amp; Reports</a></li>
              </ul>
            </li>
            <li className="nav-team-menu">
              <a
                href="#team"
                className={`nav-link nav-team-trigger${
                  ['team', 'alumni-section'].includes(activeSection) ? ' active' : ''
                }`}
                aria-haspopup="true"
                aria-controls="team-submenu"
              >
                Team
                <svg
                  className="nav-chevron"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </a>
              <ul className="nav-submenu" id="team-submenu">
                <li><a href="#team">Team</a></li>
                <li><Link to="/alumni">Alumni</Link></li>
              </ul>
            </li>
            <li>
              <Link to="/startups" className="nav-link">Entrepreneurship and Startups</Link>
            </li>
            <li>
              <Link to="/startups" className="nav-link">
                Entrepreneurship
              </Link>
            </li>
            <li>
<<<<<<< HEAD
              <Link to="/startups" className="nav-link">Entrepreneurship and Startups</Link>
=======
              <Link to="/startups" className="nav-link">
                Entrepreneurship
              </Link>
>>>>>>> origin/main
            </li>
            <li>
              <Link to="/startups" className="nav-link">Entrepreneurship and Startups</Link>
            </li>
            <li>
              <Link to="/startups" className="nav-link">
                Entrepreneurship
              </Link>
            </li>
            <li>
              <Link to="/admin" className="nav-link">
                Admin
              </Link>
            </li>
          </ul>
          <div className="nav-actions">
            <a href="#join" className="btn btn-primary btn-sm">
              Join Cell
            </a>
          </div>
        </nav>

        {/* Hamburger Button (Mobile) */}
        <button
          ref={hamburgerRef}
          id="hamburger-toggle"
          type="button"
          className="hamburger-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-controls="mobile-drawer"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        ref={drawerRef}
        id="mobile-drawer"
        className={`mobile-nav-drawer${menuOpen ? ' open' : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!menuOpen}
      >
        <ul className="mobile-nav-links">
          <li>
            <a href="#home" className="mobile-nav-link" onClick={closeMenu}>
              Home
            </a>
          </li>
          <li className="mobile-nav-group">
            <a href="#about" className="mobile-nav-link" onClick={closeMenu}>
              About EDC
            </a>
            <ul className="mobile-nav-sub-links">
              <li>
                <a href="#edc-universe" className="mobile-nav-link" onClick={closeMenu}>
                  Our Ecosystem
                </a>
              </li>
              <li>
                <a href="#initiatives" className="mobile-nav-link" onClick={closeMenu}>
                  What We Do
                </a>
              </li>
              <li>
                <a href="#faq" className="mobile-nav-link" onClick={closeMenu}>
                  FAQ
                </a>
              </li>
              <li>
                <a href="#contact" className="mobile-nav-link" onClick={closeMenu}>
                  Contact
                </a>
              </li>
            </ul>
          </li>
          <li>
            <a href="#faculty" className="mobile-nav-link" onClick={closeMenu}>
              Faculty Leadership
            </a>
          </li>
          <li className="mobile-nav-group">
            <a href="#events" className="mobile-nav-link" onClick={closeMenu}>
              Events
            </a>
            <ul className="mobile-nav-sub-links">
              <li>
                <a href="#event-calendar" className="mobile-nav-link" onClick={closeMenu}>
                  Event Calendar
                </a>
              </li>
              <li>
                <a href="#events" className="mobile-nav-link" onClick={closeMenu}>
                  Events &amp; Reports Gallery
                </a>
              </li>
            </ul>
          </li>
          <li className="mobile-nav-group">
            <a href="#team" className="mobile-nav-link" onClick={closeMenu}>
              Core Team &amp; Organizers
            </a>
            <ul className="mobile-nav-sub-links">
              <li>
                <Link to="/alumni" className="mobile-nav-link" onClick={closeMenu}>
                  Alumni &amp; Former Members
                </Link>
              </li>
            </ul>
          </li>
          <li>
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>Entrepreneurship and Startups</Link>
          </li>
          <li>
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>
              Entrepreneurship &amp; Startups
            </Link>
          </li>
          <li>
<<<<<<< HEAD
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>Entrepreneurship and Startups</Link>
=======
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>
              Entrepreneurship &amp; Startups
            </Link>
>>>>>>> origin/main
          </li>
          <li>
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>Entrepreneurship and Startups</Link>
          </li>
          <li>
            <Link to="/startups" className="mobile-nav-link" onClick={closeMenu}>
              Entrepreneurship &amp; Startups
            </Link>
          </li>
          <li>
            <Link to="/admin" className="mobile-nav-link" onClick={closeMenu}>
              Admin Portal
            </Link>
          </li>
          <li>
            <a href="#join" className="mobile-nav-link" onClick={closeMenu}>
              Join EDC BBIT
            </a>
          </li>
        </ul>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '1rem' }}>
          <a href="#join" className="btn btn-primary" onClick={closeMenu}>
            Join EDC as Student
          </a>
          <a
            href="https://www.linkedin.com/company/ed-cell-bbit/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <LinkedInIcon size={18} />
            Official LinkedIn
          </a>
        </div>
        <div className="drawer-institution">
          <InstitutionMarks />
          <span className="drawer-location">{institutionLocation}</span>
          <span className="drawer-contact">{institutionContact}</span>
        </div>
      </div>
    </header>
  );
}
