import { useMemo, useRef, useState, useEffect } from 'react';
import { assetUrl, getSafeUrl } from '../lib/url';

const EVENT_FILTERS = [
  { key: 'all', label: 'All Events' },
  { key: 'competitions', label: 'Competitions & Hackathons' },
  { key: 'workshops', label: 'Workshops & Masterclasses' },
  { key: 'outreach', label: 'Outreach & STEM' },
];

export default function EventsSection({ events = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [modalEvent, setModalEvent] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [visibleCards, setVisibleCards] = useState(new Set());
  const modalRef = useRef(null);
  const cardsRef = useRef([]);
const counts = useMemo(() => {
    const map = { all: events.length };
    EVENT_FILTERS.slice(1).forEach(({ key }) => {
      map[key] = events.filter((e) => e.category === key).length;
    });
    return map;
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (activeCategory === 'all') return events;
    return events.filter((e) => e.category === activeCategory);
  }, [events, activeCategory]);
  
  // IntersectionObserver for scroll-triggered animations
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
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, [filteredEvents.length]);


  const openModal = (evt) => {
    const gallery = (evt.gallery || [])
      .map((img) => getSafeUrl(img, true))
      .filter(Boolean);
    if (gallery.length === 0) {
      gallery.push(
        getSafeUrl(evt.coverImage, true) || assetUrl('assets/images/events/bbit-campus.jpg')
      );
    }
    setModalEvent({ ...evt, resolvedGallery: gallery });
    setActiveImage(gallery[0]);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    modalRef.current?.close();
    setModalEvent(null);
  };

  return (
    <>
      <section id="events" className="events-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Campus Milestones</span>
            <h2 className="section-title">
              Flagship <span className="text-gradient">Events &amp; Hackathons</span>
            </h2>
            <p className="section-desc">
              Marquee competitions, hackathons, outreach programs, and masterclasses engineered by
              EDC, IIC, and campus partner clubs.
            </p>
          </div>

          <div className="events-controls-bar">
            <div className="filter-pills-group" role="tablist" aria-label="Event categories">
              {EVENT_FILTERS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className={`event-filter-btn${activeCategory === key ? ' active' : ''}`}
                  onClick={() => setActiveCategory(key)}
                >
                  {label} ({counts[key] ?? 0})
                </button>
              ))}
            </div>
          </div>

          <div id="events-grid" className="events-grid alternating-layout">
            {filteredEvents.length === 0 ? (
              <div
                className="glass-panel"
                style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}
              >
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                  No events found in this category.
                </p>
              </div>
            ) : (
              filteredEvents.map((evt, idx) => {
                const hasWinners = evt.winners && (evt.winners.pitch || evt.winners.poster);
                const attendanceLink = getSafeUrl(evt.links?.attendance);
                const feedbackLink = getSafeUrl(evt.links?.feedback);
                const mediaLink = getSafeUrl(evt.links?.media);
                const docsLink = attendanceLink || feedbackLink || mediaLink;
                const coverImage = getSafeUrl(evt.coverImage, true);
                const isEven = idx % 2 === 0;
                const isVisible = visibleCards.has(idx.toString());
                const isFeatured = idx === 0 && activeCategory === 'all';

                return (
                  <article
                    key={evt.id}
                    ref={(el) => { cardsRef.current[idx] = el; }}
                    data-index={idx}
                    className={`event-card glass-panel${isVisible ? ' animate-in' : ''} ${isFeatured ? ' featured-event' : ''} ${isEven ? ' card-left' : ' card-right'}`}
                    onClick={() => openModal(evt)}
                    style={{ '--delay': `${idx * 100}ms` }}
                  >
                    <div className="event-image-wrap">
                      <img
                        src={coverImage}
                        alt={evt.title}
                        className="event-cover-img"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = assetUrl('assets/images/events/bbit-campus.jpg');
                        }}
                      />
                      <span className="event-badge-floating">{evt.badge || 'Official Event'}</span>
                    </div>

                    <div className="event-content-body">
                      <div className="event-date-venue">
                        <span>📅 {evt.date}</span>
                        <span>📍 {evt.venue}</span>
                      </div>

                      <h3 className="event-title">{evt.title}</h3>
                      <p className="event-description">{evt.description}</p>

                      {hasWinners && (
                        <div className="event-winners-highlight">
                          <strong>🏆 Top Awardees:</strong>{' '}
                          <span>
                            {evt.winners.pitch
                              ? evt.winners.pitch[0].team
                              : evt.winners.poster[0].team}{' '}
                            (1st Prize)
                          </span>
                        </div>
                      )}

                      {evt.speaker && (
                        <div className="event-speaker-highlight">
                          <strong>🎙️ Keynote:</strong> {evt.speaker.name}
                        </div>
                      )}

                      <div className="event-meta-pill">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span>{evt.stats || 'EDC BBIT Milestone'}</span>
                      </div>

                      <div className="event-card-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm view-event-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openModal(evt);
                          }}
                        >
                          📸 View Report &amp; Gallery
                        </button>
                        {docsLink && (
                          <a
                            href={docsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                            title="View Official Report / Links"
                            onClick={(e) => e.stopPropagation()}
                          >
                            📄 Docs
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Event Details & Gallery Modal */}
      <dialog
        ref={modalRef}
        id="event-detail-modal"
        className="custom-modal glass-modal event-modal"
        aria-labelledby="event-modal-title"
        onClick={(e) => {
          if (e.target === modalRef.current) closeModal();
        }}
        onCancel={() => setModalEvent(null)}
      >
        {modalEvent && (
          <>
            <div className="modal-header">
              <div>
                <span
                  id="event-modal-badge"
                  className="event-badge-floating"
                  style={{ position: 'static', marginBottom: '0.4rem', display: 'inline-block' }}
                >
                  {modalEvent.badge || 'Official Event'}
                </span>
                <h3 id="event-modal-title" style={{ marginTop: '0.2rem' }}>
                  {modalEvent.title}
                </h3>
                <div id="event-modal-meta" className="event-modal-meta">
                  <span>
                    📅 <strong>Date:</strong> {modalEvent.date}
                  </span>
                  <span>
                    📍 <strong>Venue:</strong> {modalEvent.venue}
                  </span>
                </div>
              </div>
              <button
                id="close-event-modal-btn"
                type="button"
                className="modal-close-btn"
                aria-label="Close modal"
                onClick={closeModal}
              >
                &times;
              </button>
            </div>

            <div className="modal-body">
              <div className="event-modal-gallery-wrap">
                <div className="event-modal-main-img-wrap">
                  <img
                    id="event-modal-main-img"
                    src={activeImage}
                    alt={modalEvent.title}
                    className="event-modal-main-img"
                  />
                </div>
                <div id="event-modal-thumbs" className="event-modal-thumbs-row">
                  {modalEvent.resolvedGallery.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      className={`event-thumb-btn${activeImage === img ? ' active' : ''}`}
                      onClick={() => setActiveImage(img)}
                    >
                      <img src={img} alt={`Thumbnail ${i + 1}`} loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="event-modal-body-content">
                <h4>Overview &amp; Objectives</h4>
                <p id="event-modal-desc" className="event-modal-desc-text">
                  {modalEvent.description}
                </p>

                {modalEvent.winners && (
                  <div
                    id="event-modal-winners-box"
                    className="event-modal-info-card winners-card"
                  >
                    <h4>🏆 Competition Winners</h4>
                    {modalEvent.winners.pitch && (
                      <div style={{ marginBottom: '0.8rem' }}>
                        <strong>Pitch Competition:</strong>
                        <ul className="modal-list">
                          {modalEvent.winners.pitch.map((w, i) => (
                            <li key={i}>
                              <strong>{w.prize}:</strong> {w.team} (<em>{w.theme}</em>)
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {modalEvent.winners.poster && (
                      <div>
                        <strong>Poster Competition:</strong>
                        <ul className="modal-list">
                          {modalEvent.winners.poster.map((w, i) => (
                            <li key={i}>
                              <strong>{w.prize}:</strong> {w.team} (<em>{w.theme}</em>)
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {modalEvent.speaker && (
                  <div id="event-modal-judges-box" className="event-modal-info-card judges-card">
                    <h4>🎙️ Featured Keynote Speaker</h4>
                    <div className="speaker-profile-card">
                      <strong>{modalEvent.speaker.name}</strong>
                      <span>{modalEvent.speaker.role}</span>
                      <p
                        style={{
                          fontSize: '0.85rem',
                          marginTop: '0.4rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {modalEvent.speaker.credentials}
                      </p>
                    </div>
                  </div>
                )}

                {!modalEvent.speaker && modalEvent.judges?.length > 0 && (
                  <div id="event-modal-judges-box" className="event-modal-info-card judges-card">
                    <h4>⚖️ Distinguished Judges Panel</h4>
                    <ul className="modal-list">
                      {modalEvent.judges.map((j, i) => (
                        <li key={i}>
                          <strong>{j.name}</strong> — {j.role}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {!modalEvent.speaker &&
                  !modalEvent.judges?.length &&
                  modalEvent.speakers?.length > 0 && (
                    <div id="event-modal-judges-box" className="event-modal-info-card judges-card">
                      <h4>🎙️ Session Speakers</h4>
                      <ul className="modal-list">
                        {modalEvent.speakers.map((s, i) => (
                          <li key={i}>
                            <strong>{s.name}</strong> — {s.role}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {modalEvent.highlights?.length > 0 && (
                  <div
                    id="event-modal-highlights"
                    className="event-modal-info-card highlights-card"
                  >
                    <h4>✨ Key Event Outcomes &amp; Topics</h4>
                    <ul className="modal-list">
                      {modalEvent.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div
              className="modal-footer"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div
                id="event-modal-links-box"
                style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}
              >
                {getSafeUrl(modalEvent.links?.attendance) && (
                  <a
                    href={getSafeUrl(modalEvent.links.attendance)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    📋 Attendance &amp; Participants (Drive)
                  </a>
                )}
                {getSafeUrl(modalEvent.links?.media) && (
                  <a
                    href={getSafeUrl(modalEvent.links.media)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    🎬 Media Coverage (Drive)
                  </a>
                )}
                {getSafeUrl(modalEvent.links?.feedback) && (
                  <a
                    href={getSafeUrl(modalEvent.links.feedback)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    📊 Participant Feedback Sheet
                  </a>
                )}
                {getSafeUrl(modalEvent.links?.facebook) && (
                  <a
                    href={getSafeUrl(modalEvent.links.facebook)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    🌐 Facebook Coverage
                  </a>
                )}
              </div>
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Close Report
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
