import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AmbientBackground from '../components/AmbientBackground';
import { getInitials, getSafeUrl } from '../lib/url';
import { getFounderNames, readDirectory } from './data';
import './startups.css';

const CARD_GRADIENTS = [
  ['#1e3a8a', '#60a5fa'],
  ['#064e3b', '#34d399'],
  ['#7c2d12', '#f472b6'],
  ['#312e81', '#a78bfa'],
];

const SOCIAL_META = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'twitter', label: 'X / Twitter' },
  { key: 'github', label: 'GitHub' },
  { key: 'youtube', label: 'YouTube' },
];

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Photo({
  picture,
  alt = '',
  focus,
  sizes = '100vw',
  eager = false,
  className = '',
}) {
  const src = getSafeUrl(picture?.large, true);
  if (!src) return null;
  const small = getSafeUrl(picture?.small, true);
  const srcSet =
    small && picture.smallWidth && picture.width && picture.smallWidth < picture.width
      ? `${small} ${picture.smallWidth}w, ${src} ${picture.width}w`
      : undefined;

  return (
    <img
      className={className}
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={picture.width || undefined}
      height={picture.height || undefined}
      alt={alt}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      style={focus ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined}
    />
  );
}

function getCardFallbackGradient(seed) {
  const str = String(seed || '');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  const [c0, c1] = CARD_GRADIENTS[hash % CARD_GRADIENTS.length];
  return `radial-gradient(circle at 30% 20%, ${c1}, transparent 60%), linear-gradient(${c0}, #0f172a)`;
}

function CountUpNumber({ target, animateTrigger }) {
  const [display, setDisplay] = useState(target);
  const animatedTargetRef = useRef(null);

  useEffect(() => {
    if (!animateTrigger || prefersReducedMotion()) {
      setDisplay(target);
      return undefined;
    }
    if (animatedTargetRef.current === target) {
      return undefined;
    }
    animatedTargetRef.current = target;
    if (target <= 0) {
      setDisplay(0);
      return undefined;
    }

    let rafId = 0;
    let startTime = null;
    const duration = 1100;

    setDisplay(0);
    const step = (ts) => {
      if (startTime === null) startTime = ts;
      const progress = Math.min(1, (ts - startTime) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, animateTrigger]);

  return <b>{display}</b>;
}

function StartupCard({ item }) {
  const cardRef = useRef(null);
  const hasCover = Boolean(getSafeUrl(item.background?.large, true));
  const hasLogo = Boolean(getSafeUrl(item.logo?.large, true));

  const updateTilt = (ev) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (ev.clientX - rect.left) / rect.width - 0.5;
    const y = (ev.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
  };

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
  };

  return (
    <Link
      ref={cardRef}
      className="venture-card"
      to={`/startups/${encodeURIComponent(item.id)}`}
      style={!hasCover ? { backgroundImage: getCardFallbackGradient(item.id || item.name) } : undefined}
      onPointerMove={updateTilt}
      onPointerDown={updateTilt}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      {hasCover && (
        <span className="venture-card-art" aria-hidden="true">
          <Photo
            picture={item.background}
            focus={item.focus}
            sizes="(max-width: 599px) 48vw, (max-width: 999px) 31vw, 280px"
          />
        </span>
      )}

      <span className="venture-chips">
        <span className="venture-logo" aria-hidden="true">
          {hasLogo ? (
            <Photo picture={item.logo} sizes="38px" />
          ) : (
            <span className="venture-logo-initials">{getInitials(item.name)}</span>
          )}
        </span>
        {item.batch && <span className="venture-batch">{item.batch}</span>}
      </span>

      <span className="venture-caption">
        <strong>{item.name}</strong>
        {item.tagline && <small>{item.tagline}</small>}
        {(item.sector || item.sample) && (
          <span className="venture-tag-row">
            {item.sector && <span className="venture-tag">{item.sector}</span>}
            {item.sample && <span className="venture-flag">SAMPLE</span>}
          </span>
        )}
      </span>
    </Link>
  );
}

function FounderAvatar({ founder }) {
  const [failed, setFailed] = useState(false);
  const src = getSafeUrl(founder.photo?.large, true);
  const small = getSafeUrl(founder.photo?.small, true);

  return (
    <div className="venture-founder-avatar" aria-hidden="true">
      {src && !failed ? (
        <img
          src={small || src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        getInitials(founder.name || 'Founder')
      )}
    </div>
  );
}

function StartupProfile({ item }) {
  const [lightboxImage, setLightboxImage] = useState(null);
  const dialogRef = useRef(null);

  const hasCover = Boolean(getSafeUrl(item.background?.large, true));
  const hasLogo = Boolean(getSafeUrl(item.logo?.large, true));
  const websiteUrl = getSafeUrl(item.website);

  const activeSocials = SOCIAL_META.map((meta) => ({
    ...meta,
    url: getSafeUrl(item.socialLinks?.[meta.key]),
  })).filter((entry) => Boolean(entry.url));

  const metaItems = [
    { label: 'Sector', value: item.sector },
    { label: 'Batch', value: item.batch },
    { label: 'Stage', value: item.stage },
    { label: 'Year', value: item.year },
  ].filter((entry) => Boolean(entry.value));

  const gallery = (item.gallery || []).filter((p) => Boolean(getSafeUrl(p?.large, true)));
  const founders = (item.founders || []).filter(
    (f) => f.name || f.role || f.batch || getSafeUrl(f.linkedin) || getSafeUrl(f.photo?.large, true)
  );
  const achievements = (item.achievements || []).filter(Boolean);
  const services = (item.services || []).filter(Boolean);
  const description = item.description || item.story || '';

  const openLightbox = (picture) => {
    setLightboxImage(picture);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setLightboxImage(null);
  };

  return (
    <div className="venture-detail-stack">
      <div className="venture-detail-crumbs">
        <Link className="venture-btn" to="/startups">
          ← All startups
        </Link>
      </div>

      <header
        className="venture-profile-hero"
        style={!hasCover ? { backgroundImage: getCardFallbackGradient(item.id || item.name) } : undefined}
      >
        {hasCover && (
          <Photo picture={item.background} focus={item.focus} alt={item.name} eager />
        )}
        <div className="venture-profile-chips">
          <span className="venture-logo venture-logo-lg">
            {hasLogo ? (
              <Photo picture={item.logo} sizes="54px" alt={`${item.name} logo`} />
            ) : (
              <span className="venture-logo-initials">{getInitials(item.name)}</span>
            )}
          </span>
          <div className="venture-profile-pills">
            {item.sector && <span className="venture-hero-chip">{item.sector}</span>}
            {item.batch && <span className="venture-hero-chip">{item.batch}</span>}
            {item.stage && <span className="venture-hero-chip">{item.stage}</span>}
            {item.year && <span className="venture-hero-chip">{item.year}</span>}
            {item.sample && <span className="venture-flag">SAMPLE</span>}
          </div>
        </div>
        <div className="venture-profile-caption">
          <h1>{item.name}</h1>
          {item.tagline && <p>{item.tagline}</p>}
        </div>
      </header>

      <div className="venture-detail-grid">
        <div className="venture-detail-main">
          {description && (
            <section className="venture-box venture-prose" aria-labelledby="startup-about-heading">
              <h2 className="venture-sec-sm" id="startup-about-heading">
                About {item.name}
              </h2>
              <p>{description}</p>
            </section>
          )}

          {services.length > 0 && (
            <section className="venture-box" aria-labelledby="startup-services-heading">
              <h2 className="venture-sec-sm" id="startup-services-heading">
                What we do
              </h2>
              <ul className="venture-clean-list">
                {services.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          )}

          {achievements.length > 0 && (
            <section className="venture-box" aria-labelledby="startup-achievements-heading">
              <h2 className="venture-sec-sm" id="startup-achievements-heading">
                Achievements &amp; milestones
              </h2>
              <ul className="venture-achievements-list">
                {achievements.map((ach, i) => (
                  <li key={i}>{ach}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {(metaItems.length > 0 || websiteUrl || activeSocials.length > 0) && (
          <aside className="venture-box venture-meta-card" aria-label="Startup overview">
            <h2 className="venture-sec-sm">Venture details</h2>

            {metaItems.length > 0 && (
              <dl className="venture-dl">
                {metaItems.map((entry) => (
                  <div key={entry.label}>
                    <dt>{entry.label}</dt>
                    <dd>{entry.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {websiteUrl && (
              <a
                className="venture-btn venture-btn-main venture-btn-block"
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit website ↗
              </a>
            )}

            {activeSocials.length > 0 && (
              <div className="venture-social-links" aria-label="Social links">
                {activeSocials.map((social) => (
                  <a
                    key={social.key}
                    className="venture-btn venture-btn-sm"
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.label} ↗
                  </a>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>

      {founders.length > 0 && (
        <section className="venture-box" aria-labelledby="startup-founders-heading">
          <h2 className="venture-sec-sm" id="startup-founders-heading">
            Founders
          </h2>
          <div className="venture-founders-grid">
            {founders.map((founder) => {
              const linkedinUrl = getSafeUrl(founder.linkedin);
              return (
                <article key={founder.id || founder.name} className="venture-founder-card">
                  <FounderAvatar founder={founder} />
                  <div className="venture-founder-info">
                    {founder.name && <h3>{founder.name}</h3>}
                    {founder.role && <p className="venture-founder-role">{founder.role}</p>}
                    {founder.batch && <p className="venture-founder-batch">Batch {founder.batch}</p>}
                    {linkedinUrl && (
                      <a
                        className="venture-founder-linkedin"
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="venture-box" aria-labelledby="startup-gallery-heading">
          <h2 className="venture-sec-sm" id="startup-gallery-heading">
            Gallery
          </h2>
          <div className="venture-gallery-grid">
            {gallery.map((pic, index) => (
              <button
                key={`${pic.large}-${index}`}
                type="button"
                className="venture-gallery-thumb"
                onClick={() => openLightbox(pic)}
                aria-label={`View gallery photo ${index + 1} for ${item.name}`}
              >
                <Photo picture={pic} alt={`${item.name} gallery ${index + 1}`} sizes="320px" />
              </button>
            ))}
          </div>
        </section>
      )}

      <dialog
        ref={dialogRef}
        className="venture-lightbox"
        aria-label={`${item.name} gallery preview`}
        onClick={(ev) => {
          if (ev.target === dialogRef.current) closeLightbox();
        }}
        onCancel={() => setLightboxImage(null)}
      >
        {lightboxImage && (
          <div className="venture-lightbox-inner">
            <Photo picture={lightboxImage} alt={`${item.name} gallery enlarged`} sizes="90vw" eager />
            <button type="button" className="venture-btn" onClick={closeLightbox}>
              Close
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}

export default function StartupPages({ directory = false }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [statsTriggered, setStatsTriggered] = useState(false);

  const mainRef = useRef(null);
  const statsRef = useRef(null);
  const allSectionRef = useRef(null);

  useEffect(() => {
    document.body.className = 'startups-page';
    return () => {
      document.body.className = '';
    };
  }, []);

  useEffect(() => {
    let active = true;
    let sequence = 0;

    async function refresh() {
      const request = ++sequence;
      try {
        const result = await readDirectory(false);
        if (active && request === sequence) {
          setData(result);
          setError('');
        }
      } catch (err) {
        if (active && request === sequence) {
          setError(err.message || 'Could not load startups.');
        }
      }
    }

    refresh();
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    const timer = window.setInterval(onVisible, 30000);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const startups = data?.startups || [];
  const settings = data?.settings || {};

  const selectedStartup = useMemo(
    () => (id ? startups.find((s) => s.id === id) : null),
    [id, startups]
  );

  useEffect(() => {
    if (id && selectedStartup) {
      document.title = `${selectedStartup.name} | Entrepreneurship & Startups | EDC BBIT`;
    } else {
      document.title = 'Entrepreneurship and Startups | EDC BBIT';
    }
  }, [id, selectedStartup]);

  useEffect(() => {
    if (directory && allSectionRef.current && data) {
      allSectionRef.current.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }, [directory, data]);

  // Live metrics across published startups
  const metrics = useMemo(() => {
    const founderSet = new Set();
    const sectorSet = new Set();

    startups.forEach((s) => {
      getFounderNames(s).forEach((name) => founderSet.add(name.toLowerCase()));
      if (s.sector) sectorSet.add(s.sector);
    });

    return {
      startups: startups.length,
      founders: founderSet.size,
      sectors: sectorSet.size,
    };
  }, [startups]);

  const featuredStartups = useMemo(() => startups.filter((s) => s.featured), [startups]);

  const batchOptions = useMemo(() => {
    const set = new Set([
      ...(settings.batches || []),
      ...startups.map((s) => s.batch).filter(Boolean),
    ]);
    return [...set].sort();
  }, [settings.batches, startups]);

  const sectorOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const sec of [...(settings.sectors || []), ...startups.map((s) => s.sector).filter(Boolean)]) {
      const key = sec.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(sec);
      }
    }
    return ['All', ...list];
  }, [settings.sectors, startups]);

  // Reset invalid selections if sector/batch options change
  useEffect(() => {
    if (selectedBatch && !batchOptions.includes(selectedBatch)) {
      setSelectedBatch('');
    }
  }, [batchOptions, selectedBatch]);

  useEffect(() => {
    if (selectedSector !== 'All' && !sectorOptions.includes(selectedSector)) {
      setSelectedSector('All');
    }
  }, [sectorOptions, selectedSector]);

  const filteredStartups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return startups.filter((s) => {
      if (selectedSector !== 'All' && s.sector !== selectedSector) return false;
      if (selectedBatch && s.batch !== selectedBatch) return false;
      if (!q) return true;
      const haystack = [
        s.name,
        s.tagline,
        s.sector,
        s.batch,
        s.stage,
        ...getFounderNames(s),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [startups, selectedSector, selectedBatch, searchQuery]);

  const hasData = Boolean(data);
  const hasFeatured = featuredStartups.length > 0;

  // Left-right slide-in on scroll & count-up stats trigger
  useEffect(() => {
    if (id || !hasData) return undefined;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setStatsTriggered(true);
      return undefined;
    }

    const container = mainRef.current;
    if (!container) return undefined;

    const targets = [...container.querySelectorAll('.venture-reveal')];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (entry.target === statsRef.current) {
            setStatsTriggered(true);
          }
          const offset = entry.target.dataset.from || '-60px';
          entry.target.animate(
            [
              { opacity: 0, translate: `${offset} 0` },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
          );
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el, index) => {
      el.dataset.from = index % 2 ? '60px' : '-60px';
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [id, hasData, hasFeatured]);

  const handleExploreClick = () => {
    allSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <>
      <AmbientBackground />
      <div className="venture-site">
        <div className="venture-shell">
          <header className="venture-topbar venture-box">
            <div className="venture-topbar-brand">
              <Link to="/startups" className="venture-brand-title">
                <h1>Entrepreneurship and Startups</h1>
              </Link>
              <small>EDC BBIT</small>
            </div>
            <div className="venture-topbar-actions">
              <Link className="venture-btn" to="/">
                ← Back to EDC BBIT
              </Link>
            </div>
          </header>

          {error && (
            <p className="venture-error" role="alert">
              {error}
            </p>
          )}

          {id ? (
            <main className="venture-main">
              {selectedStartup ? (
                <StartupProfile item={selectedStartup} />
              ) : (
                <div className="venture-box venture-empty-state">
                  <p>{data ? 'This startup is unavailable or unpublished.' : 'Loading startup…'}</p>
                  <Link className="venture-btn venture-btn-main" to="/startups">
                    Back to Startups
                  </Link>
                </div>
              )}
            </main>
          ) : (
            <main ref={mainRef} className="venture-main venture-stack">
              <section className="venture-hero venture-reveal" aria-labelledby="startups-hero-title">
                {data?.pictures?.home && (
                  <Photo
                    className="venture-hero-bg"
                    picture={data.pictures.home}
                    alt=""
                    eager
                  />
                )}
                <div className="venture-glass">
                  <span className="venture-pill">Entrepreneurship Development Cell</span>
                  <h2 id="startups-hero-title">Entrepreneurship and Startups</h2>
                  <p>{settings.hero}</p>
                  <button
                    type="button"
                    className="venture-btn venture-btn-main"
                    onClick={handleExploreClick}
                  >
                    Explore startups
                  </button>
                </div>
              </section>

              <section
                ref={statsRef}
                className="venture-stats venture-reveal"
                aria-label="Startup ecosystem counts"
              >
                <div className="venture-box venture-stat-box">
                  <CountUpNumber target={metrics.startups} animateTrigger={statsTriggered} />
                  <span>Startups</span>
                </div>
                <div className="venture-box venture-stat-box">
                  <CountUpNumber target={metrics.founders} animateTrigger={statsTriggered} />
                  <span>Founders</span>
                </div>
                <div className="venture-box venture-stat-box">
                  <CountUpNumber target={metrics.sectors} animateTrigger={statsTriggered} />
                  <span>Sectors</span>
                </div>
              </section>

              {featuredStartups.length > 0 && (
                <section className="venture-section venture-reveal" aria-labelledby="featured-heading">
                  <h2 className="venture-sec" id="featured-heading">
                    Featured startups
                  </h2>
                  <div className="venture-grid">
                    {featuredStartups.map((item) => (
                      <StartupCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}

              <section
                ref={allSectionRef}
                id="all-startups"
                className="venture-section venture-reveal"
                aria-labelledby="all-startups-heading"
              >
                <h2 className="venture-sec" id="all-startups-heading">
                  All startups
                </h2>

                <div className="venture-filters">
                  <input
                    id="startup-search"
                    type="search"
                    aria-label="Search startups or founders"
                    placeholder="Search name or founder"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <select
                    id="startup-batch-filter"
                    aria-label="Filter by batch"
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                  >
                    <option value="">All batches</option>
                    {batchOptions.map((batch) => (
                      <option key={batch} value={batch}>
                        {batch}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="venture-sector-row" role="group" aria-label="Filter by sector">
                  {sectorOptions.map((sector) => (
                    <button
                      key={sector}
                      type="button"
                      className={`venture-btn${selectedSector === sector ? ' on' : ''}`}
                      aria-pressed={selectedSector === sector}
                      onClick={() => setSelectedSector(sector)}
                    >
                      {sector}
                    </button>
                  ))}
                </div>

                {filteredStartups.length > 0 ? (
                  <div className="venture-grid">
                    {filteredStartups.map((item) => (
                      <StartupCard key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <div className="venture-box venture-empty-state">
                    <p>
                      {startups.length === 0
                        ? 'No published startups yet.'
                        : 'No startups match. Try another name, sector or batch.'}
                    </p>
                    {(searchQuery || selectedSector !== 'All' || selectedBatch) && (
                      <button
                        type="button"
                        className="venture-btn"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedSector('All');
                          setSelectedBatch('');
                        }}
                      >
                        Reset filters
                      </button>
                    )}
                  </div>
                )}
              </section>

              {settings.about && (
                <section className="venture-section venture-reveal" aria-labelledby="startups-about-heading">
                  <h2 className="venture-sec" id="startups-about-heading">
                    About
                  </h2>
                  <div className="venture-box venture-about-box">
                    <p>{settings.about}</p>
                  </div>
                </section>
              )}
            </main>
          )}

          <footer className="venture-footer">
            <p>© EDC BBIT, Budge Budge Institute of Technology</p>
            <div className="venture-footer-links">
              <Link to="/">Back to EDC BBIT</Link>
              <Link to="/admin">Admin Portal</Link>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
