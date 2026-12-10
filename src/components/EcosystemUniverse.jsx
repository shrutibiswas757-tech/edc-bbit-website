import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_EDC_DATA } from '../data/edcData';
import { ExternalLinkIcon } from './Icons';

function makeParticles() {
  const random = (min, max) => min + Math.random() * (max - min);
  return Array.from({ length: 255 }, () => ({
    arm: Math.floor(Math.random() * 3),
    progress: Math.random(),
    scatter: random(-0.07, 0.07),
    size: random(0.45, 1.45),
    phase: random(0, Math.PI * 2),
    speed: random(0.55, 1.5),
    tint: Math.random(),
  }));
}

export default function EcosystemUniverse() {
  const nodes = INITIAL_EDC_DATA.ecosystemNodes;
  const [selectedId, setSelectedId] = useState('bbit-campus');
  const [dossierNode, setDossierNode] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const dialogRef = useRef(null);
  const planetRefs = useRef([]);
  const particles = useMemo(() => makeParticles(), []);

  const animRef = useRef({
    frameId: 0,
    visible: true,
    rotation: 0,
    dragPointer: null,
    dragged: false,
    suppressClick: false,
    lastTouchNode: '',
    lastTouchAt: 0,
    width: 0,
    height: 0,
    dossierOpen: false,
  });

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) || nodes[0],
    [nodes, selectedId]
  );

  const drawGalaxy = useCallback(
    (now) => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      const state = animRef.current;
      if (!stage || !context || !state.width || !state.height) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const { width, height, rotation } = state;
      context.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radiusX = width * 0.48;
      const radiusY = height * 0.46;
      const spin = rotation + (reduced ? 0 : now * 0.000025);

      const small = width <= 520;
      const orbitBands = small
        ? [
            [0.34, 0.35],
            [0.42, 0.43],
            [0.48, 0.49],
          ]
        : [
            [0.3, 0.29],
            [0.39, 0.39],
            [0.48, 0.48],
          ];

      orbitBands.forEach(([orbitX, orbitY], index) => {
        context.beginPath();
        context.ellipse(cx, cy, width * orbitX, height * orbitY, 0, 0, Math.PI * 2);
        context.strokeStyle = 'rgba(4, 18, 45, .88)';
        context.lineWidth = 2.15;
        context.shadowColor = 'rgba(2, 10, 28, .4)';
        context.shadowBlur = 3;
        context.stroke();

        context.beginPath();
        context.ellipse(cx, cy, width * orbitX, height * orbitY, 0, 0, Math.PI * 2);
        context.strokeStyle = [
          'rgba(73, 157, 225, .9)',
          'rgba(162, 111, 226, .86)',
          'rgba(246, 189, 88, .94)',
        ][index];
        context.lineWidth = 0.75;
        context.shadowBlur = 0;
        context.stroke();
      });
      context.shadowBlur = 0;

      for (let arm = 0; arm < 3; arm += 1) {
        context.beginPath();
        for (let step = 0; step <= 120; step += 1) {
          const progress = step / 120;
          const theta = progress * Math.PI * 2.35 + arm * ((Math.PI * 2) / 3) + spin;
          const r = 0.08 + progress * 0.88;
          const x = cx + Math.cos(theta) * radiusX * r;
          const y = cy + Math.sin(theta) * radiusY * r;
          if (step === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = 'rgba(72, 119, 193, 0.36)';
        context.lineWidth = 1.35;
        context.stroke();
      }

      particles.forEach((particle) => {
        const theta =
          particle.progress * Math.PI * 2.35 + particle.arm * ((Math.PI * 2) / 3) + spin;
        const r = (0.08 + particle.progress * 0.88) * (1 + particle.scatter);
        const x = cx + Math.cos(theta) * radiusX * r;
        const y = cy + Math.sin(theta) * radiusY * r;
        const shimmer = reduced
          ? 0.72
          : 0.48 + (Math.sin(now * 0.001 * particle.speed + particle.phase) + 1) * 0.26;
        const color =
          particle.tint > 0.82
            ? `rgba(255, 215, 133, ${shimmer})`
            : `rgba(177, 204, 255, ${shimmer})`;
        context.beginPath();
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fillStyle = color;
        context.fill();
      });

      const planets = planetRefs.current.filter(Boolean);
      const phases = planets.map(
        (_, index) => -Math.PI / 2 + index * ((Math.PI * 2) / Math.max(1, planets.length))
      );
      const period = 72000;
      const rx = small ? 34 : 39;
      const ry = small ? 35 : 39;
      const t = reduced ? 0 : now;

      planets.forEach((planet, index) => {
        const angle = phases[index] + (t * Math.PI * 2) / period + rotation;
        planet.style.setProperty('--planet-x', `${50 + Math.cos(angle) * rx}%`);
        planet.style.setProperty('--planet-y', `${50 + Math.sin(angle) * ry}%`);
      });
    },
    [particles]
  );

  const syncAnimation = useCallback(() => {
    const state = animRef.current;
    const stage = stageRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = state.visible && !state.dossierOpen && !reduced;

    stage?.classList.toggle('universe-galaxy-paused', !shouldAnimate);

    const phone = window.matchMedia('(max-width: 767px)');
    let lastPaint = -Infinity;
    const tick = (now) => {
      state.frameId = 0;
      if (!state.visible || state.dossierOpen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      if (!phone.matches || now - lastPaint >= 32) {
        drawGalaxy(now);
        lastPaint = now;
      }
      state.frameId = window.requestAnimationFrame(tick);
    };

    if (shouldAnimate && !state.frameId) {
      state.frameId = window.requestAnimationFrame(tick);
    } else if (!shouldAnimate && state.frameId) {
      window.cancelAnimationFrame(state.frameId);
      state.frameId = 0;
      drawGalaxy(performance.now());
    }
  }, [drawGalaxy]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      animRef.current.width = rect.width;
      animRef.current.height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGalaxy(performance.now());
    };

    let ro;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resizeCanvas);
      ro.observe(stage);
    } else {
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }
    resizeCanvas();

    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          animRef.current.visible = entry.isIntersecting;
          syncAnimation();
        },
        { threshold: 0.08 }
      );
      io.observe(stage);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.addEventListener?.('change', syncAnimation);

    const onPointerMove = (event) => {
      const state = animRef.current;
      if (!state.dragPointer || state.dragPointer.id !== event.pointerId) return;
      const dx = event.clientX - state.dragPointer.lastX;
      const total = Math.hypot(event.clientX - state.dragPointer.x, event.clientY - state.dragPointer.y);
      if (total > 7) {
        state.dragged = true;
        setIsDragging(true);
      }
      if (state.dragged) {
        state.rotation += dx * 0.006;
        drawGalaxy(performance.now());
      }
      state.dragPointer.lastX = event.clientX;
    };

    const finishDrag = (event) => {
      const state = animRef.current;
      if (!state.dragPointer || state.dragPointer.id !== event.pointerId) return;
      if (state.dragged) {
        state.suppressClick = true;
        window.setTimeout(() => {
          animRef.current.suppressClick = false;
        }, 450);
      }
      state.dragPointer = null;
      setIsDragging(false);
      syncAnimation();
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', finishDrag);
    document.addEventListener('pointercancel', finishDrag);

    syncAnimation();

    return () => {
      if (animRef.current.frameId) {
        window.cancelAnimationFrame(animRef.current.frameId);
        animRef.current.frameId = 0;
      }
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      reducedMotion.removeEventListener?.('change', syncAnimation);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', finishDrag);
      document.removeEventListener('pointercancel', finishDrag);
    };
  }, [drawGalaxy, syncAnimation]);

  const openDossier = (node) => {
    setSelectedId(node.id);
    setDossierNode(node);
    animRef.current.dossierOpen = true;
    syncAnimation();
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closeDossier = () => {
    dialogRef.current?.close();
    setDossierNode(null);
    animRef.current.dossierOpen = false;
    syncAnimation();
  };

  const handleStagePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    animRef.current.dragPointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
    };
    animRef.current.dragged = false;
  };

  const handleNodeClick = (event, node) => {
    if (animRef.current.suppressClick) {
      animRef.current.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    setSelectedId(node.id);
    const now = performance.now();
    if (
      event.detail > 0 &&
      node.id === animRef.current.lastTouchNode &&
      now - animRef.current.lastTouchAt < 420
    ) {
      openDossier(node);
      animRef.current.lastTouchNode = '';
      animRef.current.lastTouchAt = 0;
      return;
    }
    animRef.current.lastTouchNode = event.detail > 0 ? node.id : '';
    animRef.current.lastTouchAt = event.detail > 0 ? now : 0;
  };

  const renderOrbitGroup = (orbitName, startIndex) => (
    <div className={`universe-orbit orbit-${orbitName}`}>
      {nodes
        .filter((node) => node.orbit === orbitName)
        .map((node, localIdx) => {
          const globalIdx = startIndex + localIdx;
          const isActive = selectedNode.id === node.id;
          return (
            <button
              key={node.id}
              ref={(el) => {
                planetRefs.current[globalIdx] = el;
              }}
              className={`universe-node ${node.nodeKey}${isActive ? ' active-node' : ''}`}
              type="button"
              data-node-id={node.id}
              aria-pressed={isActive}
              title="Double-click to open full dossier"
              onClick={(e) => handleNodeClick(e, node)}
              onDoubleClick={() => openDossier(node)}
            >
              <span className="planet-content">
                <i className="node-dot" />
                <span className="planet-copy">
                  <strong>{node.shortLabel || node.title}</strong>
                  <small>{node.subtitle}</small>
                </span>
              </span>
            </button>
          );
        })}
    </div>
  );

  return (
    <section id="edc-universe" className="universe-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Our Ecosystem</span>
          <h2 className="section-title">
            The <span className="text-gradient">EDC BBIT Universe</span>
          </h2>
          <p className="section-desc">
            A campus network connecting ideas, research, student communities, and entrepreneurship.
          </p>
        </div>

        <div className="universe-shell">
          <div className="universe-topline">
            <span className="universe-status">
              <span /> IDEAS IN MOTION
            </span>
            <span className="universe-hint">
              💡 Click circle for overview • <strong>Double-click for full dossier</strong>
            </span>
          </div>

          <div
            ref={stageRef}
            className={`universe-stage${isDragging ? ' is-dragging' : ''}${
              dossierNode ? ' is-dossier-open' : ''
            }`}
            onPointerDown={handleStagePointerDown}
          >
            <canvas ref={canvasRef} className="universe-starfield" aria-hidden="true" />
            <div className="universe-core" aria-label="EDC BBIT Core">
              <strong>EDC</strong>
              <span>BBIT</span>
            </div>
            {renderOrbitGroup('inner', 0)}
            {renderOrbitGroup('middle', 2)}
            {renderOrbitGroup('outer', 4)}
          </div>

          <div className="universe-detail glass-panel" aria-live="polite">
            <div className="universe-detail-topline">
              <span className="universe-detail-kicker">EXPLORE THE NETWORK</span>
              <span
                className={`universe-detail-badge ${selectedNode.legendClass || 'legend-teal'}`}
                id="universe-detail-badge"
              >
                {selectedNode.badge}
              </span>
            </div>
            <h3 id="universe-detail-title">{selectedNode.title}</h3>
            <p id="universe-detail-description">{selectedNode.description}</p>
            <div className="universe-detail-actions">
              <button
                id="open-planet-modal-btn"
                className="btn btn-primary btn-sm"
                type="button"
                onClick={() => openDossier(selectedNode)}
              >
                🔍 Explore {selectedNode.title} Dossier
              </button>
              {selectedNode.url && selectedNode.url !== '#' && (
                selectedNode.url.startsWith('/') ? (
                  <Link
                    id="universe-detail-url"
                    to={selectedNode.url}
                    className="btn btn-outline btn-sm"
                  >
                    {selectedNode.urlLabel || 'Visit Official Portal'}
                  </Link>
                ) : (
                  <a
                    id="universe-detail-url"
                    href={selectedNode.url}
                    target={selectedNode.url.startsWith('#') ? undefined : '_blank'}
                    rel={selectedNode.url.startsWith('#') ? undefined : 'noopener noreferrer'}
                    className="btn btn-outline btn-sm"
                  >
                    {selectedNode.urlLabel || 'Visit Official Portal'}
                  </a>
                )
              )}
            </div>
          </div>

          <div className="universe-legend" aria-label="Ecosystem colors">
            <span>
              <i className="legend-teal" /> Campus
            </span>
            <span>
              <i className="legend-coral" /> Innovation
            </span>
            <span>
              <i className="legend-violet" /> Community
            </span>
          </div>
        </div>
      </div>

      {/* Ecosystem Planet Dossier Modal */}
      <dialog
        ref={dialogRef}
        id="planet-detail-modal"
        className="custom-modal glass-modal"
        aria-labelledby="planet-modal-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDossier();
        }}
        onCancel={() => {
          setDossierNode(null);
          animRef.current.dossierOpen = false;
          syncAnimation();
        }}
      >
        {dossierNode && (
          <>
            <div className="modal-header">
              <div className="planet-modal-header-info">
                <span id="planet-modal-badge" className="planet-modal-badge">
                  {dossierNode.badge || 'Ecosystem'}
                </span>
                <h3 id="planet-modal-title">{dossierNode.title}</h3>
              </div>
              <button
                id="close-planet-modal-btn"
                type="button"
                className="modal-close-btn"
                aria-label="Close modal"
                onClick={closeDossier}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="planet-modal-grid">
                <div className="planet-modal-main">
                  <h4>Overview &amp; Mandate</h4>
                  <p id="planet-modal-overview" className="planet-modal-text">
                    {dossierNode.overview || dossierNode.description}
                  </p>
                  <div className="planet-modal-stats-box">
                    <strong>Key Metrics:</strong>{' '}
                    <span id="planet-modal-stats">
                      {dossierNode.stats || 'Integrated Campus Network'}
                    </span>
                  </div>
                  <h4>Core Programs &amp; Associated Initiatives</h4>
                  <ul id="planet-modal-events" className="planet-modal-list">
                    {(dossierNode.events || []).map((ev, idx) => (
                      <li key={idx}>{ev}</li>
                    ))}
                  </ul>
                </div>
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
              {dossierNode.url?.startsWith('/') ? (
                <Link
                  id="planet-modal-action-btn"
                  to={dossierNode.url}
                  className="btn btn-primary"
                  onClick={closeDossier}
                >
                  <span>{dossierNode.urlLabel || 'Visit Resource Portal'}</span>
                  <ExternalLinkIcon size={16} />
                </Link>
              ) : (
                <a
                  id="planet-modal-action-btn"
                  href={dossierNode.url || '#'}
                  target={dossierNode.url?.startsWith('#') ? undefined : '_blank'}
                  rel={dossierNode.url?.startsWith('#') ? undefined : 'noopener noreferrer'}
                  className="btn btn-primary"
                  onClick={() => {
                    if (dossierNode.url?.startsWith('#')) closeDossier();
                  }}
                >
                  <span>{dossierNode.urlLabel || 'Visit Resource Portal'}</span>
                  <ExternalLinkIcon size={16} />
                </a>
              )}
              <button type="button" className="btn btn-secondary" onClick={closeDossier}>
                Close Dossier
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
