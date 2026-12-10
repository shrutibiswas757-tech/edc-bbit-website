import { useEffect, useRef, useState } from 'react';

export function useArrival() {
  const ref = useRef(null);
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) { setArrived(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setArrived(true); observer.disconnect(); }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, arrived];
}

export function SectionTitle({ children }) {
  const [ref, arrived] = useArrival();
  return <h2 className="venture-section-title" ref={ref} data-arrived={arrived}>{children.split(' ').map((word,i) =>
    <span key={i} style={{ '--delay': i * 120 + 'ms' }}>{word} </span>)}</h2>;
}

export function Counters({ items }) {
  const [ref, arrived] = useArrival();
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!arrived) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame, elapsed = 0, previous;
    function tick(now) {
      if (previous != null) elapsed += now - previous;
      previous = now;
      setProgress(1 - (1 - Math.min(1,elapsed / 1200)) ** 3);
      if (elapsed < 1200) frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame); previous = null;
      if (media.matches) { elapsed = 1200; setProgress(1); }
      else if (!document.hidden && elapsed < 1200) frame = requestAnimationFrame(tick);
    }
    sync(); media.addEventListener('change',sync); document.addEventListener('visibilitychange',sync);
    return () => { cancelAnimationFrame(frame); media.removeEventListener('change',sync); document.removeEventListener('visibilitychange',sync); };
  }, [arrived]);
  const founders = new Set(items.flatMap(item => item.founders.map(f => f.linkedin || f.name.trim().toLowerCase())));
  return <dl className="venture-stats" ref={ref}>{[['Startups',items.length],['Founders',founders.size],
    ['Sectors',new Set(items.map(i=>i.sector).filter(Boolean)).size]].map(([label,n]) =>
    <div key={label}><dt>{label}</dt><dd aria-label={String(n)}>{Math.round(progress*n)}</dd></div>)}</dl>;
}

export function tilt(event) {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return;
  const el = event.currentTarget, box = el.parentElement.getBoundingClientRect();
  const x = Math.max(0, Math.min(1,(event.clientX-box.left)/box.width));
  const y = Math.max(0, Math.min(1,(event.clientY-box.top)/box.height));
  el.style.setProperty('--rx',(0.5-y)*14+'deg'); el.style.setProperty('--ry',(x-0.5)*14+'deg');
  el.style.setProperty('--gx',x*100+'%'); el.style.setProperty('--gy',y*100+'%');
}
