import SpeakersPanel from './SpeakersPanel';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadCalendarEvents } from '../lib/supabase';
import { calendarToday, upcomingEvents } from '../lib/upcomingCalendar';

const CATEGORY_NAMES = {
  competitions: 'Competitions & Hackathons',
  workshops: 'Workshops & Masterclasses',
  outreach: 'Outreach & STEM',
  general: 'General',
};

const CATEGORY_ICONS = {
  competitions: '🚀',
  workshops: '✦',
  outreach: '◎',
  general: '◇',
};

function occurrenceKey(event) {
  return event.id + '/' + event.startDate;
}

function isAwarenessDay(event) {
  return event.category === 'Awareness day' && /^00:00(?::00)?$/.test(event.startTime);
}

function endOf(event) {
  return new Date(`${event.endDate || event.startDate}T${event.endTime || '23:59'}`);
}

function dateLabel(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
}

function seedPreviousEvents(baseEvents) {
  const months = {
    jan: '01',
    feb: '02',
    mar: '03',
    apr: '04',
    may: '05',
    jun: '06',
    jul: '07',
    aug: '08',
    sep: '09',
    sept: '09',
    oct: '10',
    nov: '11',
    dec: '12',
  };

  return (baseEvents || []).flatMap((event) => {
    const raw = String(event.date || '');
    const match = raw.match(
      /(\d{1,2})(?:st|nd|rd|th)?\s*(?:[–-]\s*(\d{1,2})(?:st|nd|rd|th)?)?\s+([A-Za-z]+)(?:\s*[–-]\s*(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+))?[, ]*(20\d{2})?/i
    );
    if (!match) return [];
    const year = match[6] || '2025';
    const month =
      months[match[3].toLowerCase().slice(0, 4)] || months[match[3].toLowerCase().slice(0, 3)];
    const endMonth = match[5]
      ? months[match[5].toLowerCase().slice(0, 4)] || months[match[5].toLowerCase().slice(0, 3)]
      : month;
    if (!month || !endMonth) return [];

    const startDate = `${year}-${month}-${String(match[1]).padStart(2, '0')}`;
    const endDate = `${year}-${endMonth}-${String(match[4] || match[2] || match[1]).padStart(2, '0')}`;
    const timeMatch = raw.match(/\((\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let startTime = '10:00';
    if (timeMatch) {
      let hour = Number(timeMatch[1]) % 12;
      if (timeMatch[3].toUpperCase() === 'PM') hour += 12;
      startTime = `${String(hour).padStart(2, '0')}:${timeMatch[2]}`;
    }
    return [
      {
        id: `history-${event.id}`,
        title: event.title,
        startDate,
        startTime,
        endDate,
        endTime: '23:59',
        venue: event.venue || 'BBIT Campus',
        description: event.description || 'Past EDC BBIT event.',
        category: event.category || 'general',
        published: true,
      },
    ];
  });
}

export default function CalendarSection({ baseEvents = [], speakers = null }) {
  const [managedEvents, setManagedEvents] = useState([]);
  const [today, setToday] = useState(calendarToday);
  const [upcomingKey, setUpcomingKey] = useState(null);
  const [view, setView] = useState('upcoming');
  const [indexByView, setIndexByView] = useState({ upcoming: 0, past: 0 });
  const [categoryByView, setCategoryByView] = useState({ upcoming: 'all', past: 'all' });
  const [animDirection, setAnimDirection] = useState(null); // 'next' | 'prev' | null
  const [selectedEvent, setSelectedEvent] = useState(null);

  const busyRef = useRef(false);
  const pointerStartXRef = useRef(null);
  const dialogRef = useRef(null);
  const [revealIn, setRevealIn] = useState(false);
  const carouselRef = useRef(null);

  // Scroll-triggered reveal for the carousel: cards sweep in left / right
  useEffect(() => {
    const node = carouselRef.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealIn(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealIn(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -60px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const refresh = useCallback(async () => {
    try {
      const managed = await loadCalendarEvents();
      setManagedEvents(managed);
    } catch (error) {
      console.warn('Calendar is using its local history:', error);
    }
  }, []);

  useEffect(() => {
    refresh();
    const check = () => {
      setToday(calendarToday());
      if (!document.hidden) refresh();
    };
    const onVisibility = () => { if (!document.hidden) check(); };
    const intervalId = window.setInterval(check, 60000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refresh]);

  const allEvents = useMemo(() => {
    const historical = seedPreviousEvents(baseEvents);
    const managedIds = new Set(managedEvents.map((e) => e.id));
    return [...managedEvents, ...historical.filter((e) => !managedIds.has(e.id))];
  }, [managedEvents, baseEvents]);

  const viewEvents = useMemo(() => {
    const now = new Date();
    const published = allEvents.filter((event) => event.published !== false);
    return view === 'past'
      ? published.filter((event) => endOf(event) < now).sort((a, b) => endOf(b) - endOf(a))
      : upcomingEvents(published, today);
  }, [allEvents, view, today]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    viewEvents.forEach((event) => {
      const key = event.category || 'general';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()];
  }, [viewEvents]);

  const requestedCategory = categoryByView[view];
  const activeCategory = view === 'upcoming' && !categoryCounts.some(([key]) => key === requestedCategory)
    ? 'all' : requestedCategory;

  const items = useMemo(() => {
    if (activeCategory === 'all') return viewEvents;
    return viewEvents.filter((event) => (event.category || 'general') === activeCategory);
  }, [viewEvents, activeCategory]);

  const currentIndex = view === 'upcoming'
    ? Math.max(0, items.findIndex(event => occurrenceKey(event) === upcomingKey))
    : Math.max(0, Math.min(indexByView.past, items.length - 1));

  const selectIndex = index => {
    if (view === 'upcoming') setUpcomingKey(occurrenceKey(items[index]));
    else setIndexByView(prev => ({ ...prev, past: index }));
  };

  const move = (direction) => {
    if (items.length < 2 || busyRef.current) return;
    busyRef.current = true;
    setAnimDirection(direction > 0 ? 'next' : 'prev');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(
      () => {
        selectIndex((currentIndex + direction + items.length) % items.length);
        setAnimDirection(null);
        busyRef.current = false;
      },
      reduced ? 0 : 400
    );
  };

  const openDetails = (eventItem) => {
    setSelectedEvent(eventItem);
    dialogRef.current?.showModal();
  };

  const closeDetails = () => {
    dialogRef.current?.close();
    setSelectedEvent(null);
  };

  const stackCards = useMemo(() => {
    if (!items.length) return [];
    const count = Math.min(3, items.length);
    return Array.from({ length: count }, (_, offset) => ({
      event: items[(currentIndex + offset) % items.length],
      offset,
    }));
  }, [items, currentIndex]);

  const hasCarousel = items.length > 1;


  return (
    <>
      <section id="event-calendar" className="calendar-section">
        <div className="container">
          <div className="section-header announcement-heading">
            <span className="section-tag">EDC BBIT · CAMPUS</span>
            <h2 className="section-title">
              Latest <span className="text-gradient">Announcements</span>
            </h2>
            <p className="section-desc">
              What&apos;s happening across our campus innovation community.
            </p>
          </div>

              <div className="calendar-tabs">
            <button
              type="button"
              data-calendar-view="upcoming"
              aria-pressed={view === 'upcoming'}
              onClick={() => {
                busyRef.current = false;
                setAnimDirection(null);
                setView('upcoming');
              }}
            >
              Upcoming
            </button>
            <button
              type="button"
              data-calendar-view="past"
              aria-pressed={view === 'past'}
              onClick={() => {
                busyRef.current = false;
                setAnimDirection(null);
                setView('past');
              }}
            >
              Past events
            </button>
          </div>

              <div id="calendar-categories" className="calendar-categories" aria-label="Event Categories">
            {viewEvents.length > 0 && (
              <>
                <button
                  type="button"
                  data-index={0}
                  style={{ '--delay': '0ms' }}
                  className={`calendar-category-card calendar-3d-left${activeCategory === 'all' ? ' is-active' : ''}${
                    revealIn ? ' animate-in' : ''
                  }`}
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => {
                    setCategoryByView((prev) => ({ ...prev, [view]: 'all' }));
                    if (view === 'upcoming') setUpcomingKey(null);
                    setIndexByView((prev) => ({ ...prev, [view]: 0 }));
                  }}
                >
                  <span className="calendar-category-icon" aria-hidden="true">
                    ✦
                  </span>
                  <span className="calendar-category-name">All Events</span>
                  <span className="calendar-category-count">{viewEvents.length} events</span>
                </button>
                {categoryCounts.map(([key, count], idx) => (
                  <button
                    key={key}
                    type="button"
                    data-index={idx + 1}
                    style={{ '--delay': `${(idx + 1) * 100}ms` }}
                    className={`calendar-category-card ${idx % 2 === 0 ? 'calendar-3d-left' : 'calendar-3d-right'}${
                      activeCategory === key ? ' is-active' : ''
                    }${revealIn ? ' animate-in' : ''}`}
                    aria-pressed={activeCategory === key}
                    onClick={() => {
                      setCategoryByView((prev) => ({ ...prev, [view]: key }));
                      if (view === 'upcoming') setUpcomingKey(null);
                      setIndexByView((prev) => ({ ...prev, [view]: 0 }));
                    }}
                  >
                    <span className="calendar-category-icon" aria-hidden="true">
                      {CATEGORY_ICONS[key] || '◇'}
                    </span>
                    <span className="calendar-category-name">{CATEGORY_NAMES[key] || key}</span>
                    <span className="calendar-category-count">
                      {count} {count === 1 ? 'event' : 'events'}
                    </span>
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="calendar-speaker-layout">
            <div className="calendar-main-column">
              <div className="calendar-carousel" aria-label="Event announcements" ref={carouselRef}>
            <button
              id="calendar-prev"
              className="calendar-arrow calendar-arrow-prev"
              type="button"
              aria-label="Previous event"
              hidden={!hasCarousel}
              onClick={() => move(-1)}
            >
              &lt;
            </button>

            <div
              id="calendar-stack"
              className={`calendar-stack${revealIn ? ' is-revealed' : ''}${
                animDirection === 'next' ? ' is-next' : ''
              }${animDirection === 'prev' ? ' is-prev' : ''}`}
              role="region"
              aria-label="Event carousel"
              tabIndex={0}
              aria-live="polite"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  move(e.key === 'ArrowRight' ? 1 : -1);
                }
              }}
              onPointerDown={(e) => {
                pointerStartXRef.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (pointerStartXRef.current === null) return;
                const delta = e.clientX - pointerStartXRef.current;
                pointerStartXRef.current = null;
                if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
              }}
              onPointerCancel={() => {
                pointerStartXRef.current = null;
              }}
            >
              {stackCards.length === 0 ? (
                <div className="calendar-empty">{view === 'upcoming' ? 'No upcoming events right now. Check back soon.' : 'No events yet'}</div>
              ) : (
                stackCards.map(({ event, offset }) => {
                  const date = dateLabel(event.startDate);
                  const time = event.startTime && !(view === 'upcoming' && isAwarenessDay(event))
                    ? new Intl.DateTimeFormat('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(`2000-01-01T${event.startTime}`))
                    : '';
                  const dateLine = time ? `${date} · ${time}` : date;
                  return (
                    <article
                      key={`${event.id}-${offset}`}
                      className={`calendar-stack-card stack-layer stack-layer-${offset}`}
                      aria-hidden={offset > 0}
                    >
                      <div className="calendar-stack-content">
                        <h3>{event.title}</h3>
                        <p className="calendar-stack-description">{event.description}</p>
                        <div className="calendar-stack-footer">
                          <span className="calendar-event-date">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            <time dateTime={event.startDate}>{dateLine}</time>
                          </span>
                          {offset === 0 && (
                            <button
                              type="button"
                              className="calendar-read-more"
                              onClick={() => openDetails(event)}
                            >
                              Read More <span aria-hidden="true">&gt;</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <button
              id="calendar-next"
              className="calendar-arrow calendar-arrow-next"
              type="button"
              aria-label="Next event"
              hidden={!hasCarousel}
              onClick={() => move(1)}
            >
              &gt;
            </button>
          </div>

              <div id="calendar-dots" className="calendar-dots" aria-label="Choose event">
            {hasCarousel &&
              items.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`calendar-dot${index === currentIndex ? ' is-active' : ''}`}
                  aria-label={`Show event ${index + 1}`}
                  aria-current={index === currentIndex ? 'true' : 'false'}
                  onClick={() => selectIndex(index)}
                />
              ))}
          </div>
            </div>
            <SpeakersPanel events={baseEvents} speakers={speakers} />
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        id="calendar-detail-dialog"
        className="calendar-detail-dialog"
        aria-labelledby="calendar-detail-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDetails();
        }}
        onCancel={() => setSelectedEvent(null)}
      >
        <button
          className="calendar-dialog-close"
          type="button"
          aria-label="Close event details"
          onClick={closeDetails}
        >
          ×
        </button>
        {selectedEvent && (
          <>
            <p id="calendar-detail-date" className="calendar-dialog-date">
              {view === 'upcoming' && isAwarenessDay(selectedEvent) ? dateLabel(selectedEvent.startDate)
                : `${dateLabel(selectedEvent.startDate)} · ${selectedEvent.startTime || 'Time TBA'}`}
            </p>
            <h2 id="calendar-detail-title">{selectedEvent.title}</h2>
            <p id="calendar-detail-venue" className="calendar-dialog-venue" hidden={view === 'upcoming' && isAwarenessDay(selectedEvent) && !selectedEvent.venue}>
              {selectedEvent.venue || 'BBIT Campus'}
            </p>
            <div id="calendar-detail-description">
              {selectedEvent.description || 'More details will be announced soon.'}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
