import { useEffect, useMemo, useRef, useState } from 'react';
import { getSafeUrl } from '../lib/url';

function filterPhotoUrl(value) {
  const safeUrl = getSafeUrl(value, true);
  if (!safeUrl) return '';
  const pathname = safeUrl.split(/[?#]/, 1)[0];
  const filename = pathname.slice(pathname.lastIndexOf('/') + 1);
  if (/(?:poster|flyer|logo|bbit-campus|sales_marketing_img2|school_outreach_img2)/i.test(filename)) {
    return '';
  }
  return safeUrl;
}

export default function PhotoStrip({ events = [] }) {
  const [failedUrls, setFailedUrls] = useState(() => new Set());
  const [held, setHeld] = useState(false);
  const groupRef = useRef(null);
  const trackRef = useRef(null);

  const photos = useMemo(() => {
    const result = [];
    const seen = new Set();
    for (const event of events) {
      const candidates = [event.coverImage, ...(Array.isArray(event.gallery) ? event.gallery : [])];
      const src = candidates
        .map(filterPhotoUrl)
        .find((url) => url && !seen.has(url) && !failedUrls.has(url));
      if (!src) continue;
      seen.add(src);
      result.push({ src, title: event.title || 'EDC BBIT event' });
      if (result.length >= 12) break;
    }
    return result;
  }, [events, failedUrls]);

  const filledPhotos = useMemo(() => {
    if (!photos.length) return [];
    return Array.from({ length: Math.max(5, photos.length) }, (_, index) => photos[index % photos.length]);
  }, [photos]);

  useEffect(() => {
    const updateDuration = () => {
      const width = groupRef.current?.scrollWidth || 0;
      if (width && trackRef.current) {
        trackRef.current.style.setProperty('--event-photo-strip-duration', `${width / 45}s`);
      }
    };
    updateDuration();
    window.addEventListener('resize', updateDuration, { passive: true });
    return () => window.removeEventListener('resize', updateDuration);
  }, [filledPhotos]);

  if (!filledPhotos.length) return null;

  const handleImageError = (src) => {
    setFailedUrls((prev) => {
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  };

  return (
    <div
      id="event-photo-strip"
      className="event-photo-strip"
      role="region"
      aria-label="EDC BBIT event photographs"
      tabIndex={0}
    >
      <div
        ref={trackRef}
        id="event-photo-strip-track"
        className={`event-photo-strip-track${held ? ' is-held' : ''}`}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <div ref={groupRef} className="event-photo-strip-group" role="list">
          {filledPhotos.map((item, idx) => (
            <div key={`p1-${idx}-${item.src}`} className="event-photo-strip-card" role="listitem">
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() => handleImageError(item.src)}
              />
            </div>
          ))}
        </div>
        <div className="event-photo-strip-group" aria-hidden="true" role="presentation">
          {filledPhotos.map((item, idx) => (
            <div key={`p2-${idx}-${item.src}`} className="event-photo-strip-card">
              <img
                src={item.src}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() => handleImageError(item.src)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
