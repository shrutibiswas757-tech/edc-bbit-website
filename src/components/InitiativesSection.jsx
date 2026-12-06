import { useRef, useState, useEffect } from 'react';
import { InitiativeIcon } from './Icons';


export default function InitiativesSection({ initiatives = [] }) {
  const [visibleCards, setVisibleCards] = useState(new Set());
  const cardsRef = useRef([]);

  // IntersectionObserver for scroll-triggered 3D animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleCards((prev) => new Set([...prev, entry.target.dataset.index]));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -60px 0px' }
    );

    const timer = setTimeout(() => {
      cardsRef.current.forEach((card) => {
        if (card) observer.observe(card);
      });
    }, 80);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [initiatives.length]);
  return (
    <section id="initiatives" className="initiatives-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Core Pillars</span>
          <h2 className="section-title">
            What <span className="text-gradient">EDC BBIT Does</span>
          </h2>
          <p className="section-desc">
            Comprehensive pathways structured to help every student explore, build, and launch.
          </p>
        </div>

        <div id="initiatives-grid" className="initiatives-grid">
          {initiatives.map((item, idx) => {
            const isVisible = visibleCards.has(idx.toString());
            return (
            <article
              key={item.id || idx}
              ref={(el) => { cardsRef.current[idx] = el; }}
              data-index={idx}
              className={`initiative-card glass-panel ${idx % 2 === 0 ? 'initiative-3d-left' : 'initiative-3d-right'}${isVisible ? ' animate-in' : ''}`}
              style={{ '--delay': `${idx * 100}ms` }}
            >
              <div className="initiative-icon-wrap">
                <InitiativeIcon name={item.icon} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="initiative-tags">
                {(item.tags || []).map((tag) => (
                  <span key={tag} className="init-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
