import { useEffect, useRef } from 'react';
import '../styles/ambient.css';

export default function AmbientBackground({ originalBlobs = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layer = canvas.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = window.matchMedia('(max-width: 767px)');
    const palette = getComputedStyle(layer);
    const color = key => palette.getPropertyValue('--ambient-' + key).trim();
    const dots = color('dots');
    const blue = color('blue-ink');
    const white = color('white-rgb');
    let width, height, step, grid;
    let frame = 0;
    let previous = null;
    let elapsed = 0;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      step = mobile.matches ? 28 : 24;
      grid = new Path2D();
      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          grid.moveTo(x + 1.35, y);
          grid.arc(x, y, 1.35, 0, Math.PI * 2);
        }
      }
      restart();
    }

    function paint() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dots;
      ctx.fill(grid);
      const angle = elapsed * Math.PI * 2 / 30000;
      const cx = width * (.5 + .35 * Math.cos(angle));
      const cy = height * (.5 + .32 * Math.sin(angle));
      const radius = 105;
      const firstDot = low => Math.max(0, Math.ceil((low - step / 2) / step)) * step + step / 2;
      for (let y = firstDot(cy - radius); y < cy + radius; y += step) {
        for (let x = firstDot(cx - radius); x < cx + radius; x += step) {
          const strength = 1 - Math.hypot(x - cx, y - cy) / radius;
          if (strength <= 0) continue;
          ctx.fillStyle = 'rgba(' + blue + ',' + (.30 + .50 * strength) + ')';
          ctx.beginPath();
          ctx.arc(x, y, 1.35 + 1.7 * strength, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const travel = width + height * .22 + 240;
      const x = -120 - height * .22 + travel * ((elapsed % 9000) / 9000);
      const band = ctx.createLinearGradient(x - 88, 0, x + 88, -39);
      band.addColorStop(0, 'rgba(' + white + ',0)');
      band.addColorStop(.25, 'rgba(' + blue + ',.065)');
      band.addColorStop(.5, 'rgba(' + white + ',.76)');
      band.addColorStop(.75, 'rgba(' + blue + ',.065)');
      band.addColorStop(1, 'rgba(' + white + ',0)');
      ctx.fillStyle = band;
      ctx.fillRect(0, 0, width, height);
    }

    function tick(now) {
      if (previous !== null) elapsed += now - previous;
      previous = now;
      paint();
      frame = requestAnimationFrame(tick);
    }

    function restart() {
      cancelAnimationFrame(frame);
      previous = null;
      layer.toggleAttribute('data-paused', document.hidden);
      if (document.hidden) return;
      if (motion.matches || mobile.matches) paint();
      else frame = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    motion.addEventListener('change', restart);
    document.addEventListener('visibilitychange', restart);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', restart);
      document.removeEventListener('visibilitychange', restart);
    };
  }, []);

  return (
    <div className="ambient-background" aria-hidden="true">
      {originalBlobs ? (
        <div className="aurora-blobs">
          <i /><i /><i /><i /><i />
        </div>
      ) : (
        <><i /><i /><i /><i /></>
      )}
      <canvas ref={canvasRef} />
    </div>
  );
}
