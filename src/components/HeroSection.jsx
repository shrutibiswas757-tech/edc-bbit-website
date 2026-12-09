import { useEffect, useState } from 'react';
import { assetUrl } from '../lib/url';

export default function HeroSection({ homepage }) {
  const [cueHidden, setCueHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const hidden = window.scrollY > 80;
      setCueHidden(hidden);
      document.documentElement.classList.toggle('hero-cue-hidden', hidden);
    };
    update();
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      document.documentElement.classList.remove('hero-cue-hidden');
    };
  }, []);

  const handleScrollCue = (event) => {
    const target = document.querySelector('#edc-universe');
    if (!target) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  return (
    <section id="home" className="strip-hero">
      <div className="strip-hero-copy">
        <p id="home-label" className="strip-label">
          {homepage.heroLabel}
        </p>
        <h1 id="home-title">{homepage.heroTitle}</h1>
        <p id="home-description" className="strip-description">
          {homepage.heroDescription}
        </p>
        <div className="strip-hero-actions">
          <a href="#about" className="strip-button dark">
            Discover EDC
          </a>
          <a href="#team" className="strip-button">
            Meet the Core Team
          </a>
        </div>
        <div id="home-highlights" className="strip-highlights" aria-label="EDC activities">
          {(homepage.heroHighlights || []).map((text, idx) => (
            <span key={idx}>{text}</span>
          ))}
        </div>
      </div>

      <div className="strip-hero-mark" aria-label="EDC BBIT identity">
        <picture className="edc-mark-copy">
          <source media="(max-width: 767px)" srcSet={assetUrl('assets/images/edc-logo-mobile.webp')} type="image/webp" />
          <img
            className="edc-mark-logo"
            src={assetUrl('assets/images/edc-logo-bold.png')}
            alt="Official Entrepreneurship Development Cell logo, BBIT"
            width="400"
            height="400"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>

      <a
        className="hero-scroll-cue"
        href="#edc-universe"
        aria-label="Scroll down to explore the EDC BBIT ecosystem"
        aria-hidden={cueHidden ? 'true' : undefined}
        tabIndex={cueHidden ? -1 : undefined}
        onClick={handleScrollCue}
      >
        <span className="scroll-cue-label">SCROLL DOWN</span>
        <span className="scroll-cue-track" aria-hidden="true" />
      </a>
    </section>
  );
}
