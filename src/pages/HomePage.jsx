import AmbientBackground from '../components/AmbientBackground';
import { useCallback, useEffect, useRef, useState } from 'react';
import AboutSection from '../components/AboutSection';
import AlumniSection from '../components/AlumniSection';
import CalendarSection from '../components/CalendarSection';
import ContactSection from '../components/ContactSection';
import EcosystemUniverse from '../components/EcosystemUniverse';
import EventsSection from '../components/EventsSection';
import FacultySection from '../components/FacultySection';
import FaqSection from '../components/FaqSection';
import Footer from '../components/Footer';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import InitiativesSection from '../components/InitiativesSection';
import JoinSection from '../components/JoinSection';
import PhotoStrip from '../components/PhotoStrip';
import ScrollTopButton from '../components/ScrollTopButton';
import TeamSection from '../components/TeamSection';
import { HOMEPAGE_DEFAULTS, INITIAL_EDC_DATA } from '../data/edcData';
import { DEFAULT_TEAM_ROSTER, isFormerCoreMember, normalizeTeamRoster } from '../data/teamRoster';
import { isPastVolunteerMember, loadApprovedMembers, loadContent } from '../lib/supabase';

function deduplicateMembers(members) {
  const seen = new Set();
  return members.filter((member) => {
    if (!member || !member.name || isPastVolunteerMember(member)) return false;
    const key = member.name.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default function HomePage() {
  const [homepage, setHomepage] = useState(HOMEPAGE_DEFAULTS);
  const [initiatives, setInitiatives] = useState(INITIAL_EDC_DATA.initiatives);
  const [events, setEvents] = useState(INITIAL_EDC_DATA.events);
  const [speakers, setSpeakers] = useState(null);
  const [teamMembers, setTeamMembers] = useState(() =>
    deduplicateMembers(DEFAULT_TEAM_ROSTER)
  );
  const [alumniMembers, setAlumniMembers] = useState(INITIAL_EDC_DATA.alumniMembers);
  const [activeSection, setActiveSection] = useState('home');
  const [toasts, setToasts] = useState([]);
  const spotlightRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4300);
  }, []);

  const refreshApproved = useCallback(async () => {
    try {
      const approved = await loadApprovedMembers();
      const approvedCards = approved.map((member) => ({
        id: member.id,
        name: member.name,
        role: 'EDC Student Member',
        designation: 'EDC Student Member',
        department: member.dept,
        year: member.year,
        category: 'approved member',
        skills: member.interests || [],
        bio: 'Approved EDC BBIT student member.',
      }));
      setTeamMembers((prev) =>
        deduplicateMembers([
          ...prev.filter((member) => member.category !== 'approved member'),
          ...approvedCards,
        ])
      );
    } catch (error) {
      console.warn('Could not load approved student members:', error);
    }
  }, []);

  useEffect(() => {
    document.body.className = '';
    document.title =
      'EDC BBIT — Entrepreneurship Development Cell | Budge Budge Institute of Technology';
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const content = await loadContent();
        if (!active) return;

        if (Array.isArray(content.events)) setEvents(content.events);
        if (Array.isArray(content.initiatives)) setInitiatives(content.initiatives);
        if (Array.isArray(content.speakers)) setSpeakers(content.speakers);
        if (content.homepage && typeof content.homepage === 'object' && !Array.isArray(content.homepage)) {
          setHomepage((prev) => ({ ...prev, ...content.homepage }));
        }
        if (Array.isArray(content.members)) {
          const roster = normalizeTeamRoster(content.members);
          setTeamMembers(deduplicateMembers(roster));
          setAlumniMembers([
            ...(INITIAL_EDC_DATA.alumniMembers || []),
            ...roster.filter(isFormerCoreMember),
          ]);
        }
      } catch (error) {
        console.error('Could not load published website content from Supabase:', error);
      }
      if (active) {
        await refreshApproved();
      }
    })();

    const intervalId = window.setInterval(() => {
      if (!document.hidden) refreshApproved();
    }, 60000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [refreshApproved]);

  // Active nav section tracking on scroll
  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.pageYOffset;
      const sections = document.querySelectorAll('section[id]');
      sections.forEach((current) => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 140;
        const sectionId = current.getAttribute('id');
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight && sectionId) {
          setActiveSection(sectionId);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cursor spotlight
  useEffect(() => {
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const spotlight = spotlightRef.current;
    if (!spotlight) return;
    let frame = 0;

    const onPointerMove = (event) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        spotlight.style.setProperty('--cursor-x', `${event.clientX}px`);
        spotlight.style.setProperty('--cursor-y', `${event.clientY}px`);
        spotlight.classList.add('is-visible');
        frame = 0;
      });
    };

    const onPointerLeave = () => spotlight.classList.remove('is-visible');

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Lightweight scroll reveals
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const revealSelector = [
      '.strip-hero-copy > *',
      '.strip-hero-mark',
      'main > section > .container > *',
      '.universe-shell',
      '.universe-detail',
      '.section-header',
      '.about-grid > *',
      '.faculty-grid > *',
      '.initiatives-grid > *',
      '#events-grid > *',
      '#team-grid > *',
      '#alumni-grid > *',
      '.join-grid > *',
      '.faq-item',
      '.contact-card-box',
      '.site-footer > *',
    ].join(', ');

    const revealItems = document.querySelectorAll(revealSelector);
    document.documentElement.dataset.scrollReveals = 'enabled';

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.dataset.scrollVisible = 'true';
          currentObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    revealItems.forEach((item, index) => {
      if (item.dataset.scrollVisible === 'true') return;
      item.dataset.scrollReveal = 'true';
      item.style.setProperty('--scroll-reveal-delay', `${(index % 4) * 65}ms`);
      observer.observe(item);
    });

    return () => {
      observer.disconnect();
      delete document.documentElement.dataset.scrollReveals;
    };
  }, [events, initiatives, teamMembers, alumniMembers]);

  return (
    <>
      <AmbientBackground originalBlobs />

      <div ref={spotlightRef} className="cursor-spotlight" aria-hidden="true" />

      <Header activeSection={activeSection} />

      <main>
        <PhotoStrip events={events} />
        <HeroSection homepage={homepage} />
        <EcosystemUniverse />
        <AboutSection homepage={homepage} />
        <FacultySection />
        <InitiativesSection initiatives={initiatives} />
        <CalendarSection baseEvents={events} speakers={speakers} />
        <EventsSection events={events} />
        <TeamSection members={teamMembers} />
        <AlumniSection alumniMembers={alumniMembers} />
        <JoinSection />
        <FaqSection />
        <ContactSection />
      </main>

      <Footer />

      <div id="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '⚠️' : 'ℹ️'}</span>
            <div>{toast.message}</div>
          </div>
        ))}
      </div>

      <ScrollTopButton />
    </>
  );
}
