import { useEffect } from 'react';

export function useRowEntrance(panel, selector, items, extraItems) {
  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('speaker-arrived');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.25 });
    panel.current?.querySelectorAll(selector).forEach(row => observer.observe(row));
    return () => observer.disconnect();
  }, [panel, selector, items, extraItems]);
}
