import { useEffect, useRef } from 'react';

interface GridDot {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  baseRadius: number;
  alphaScale: number;
  stiffness: number;
  damping: number;
  repulsionScale: number;
  driftRadius: number;
  driftSpeedX: number;
  driftSpeedY: number;
  driftPhase: number;
  appearDelay: number;
  appearDuration: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  duration: number;
}

const REPULSION_RADIUS = 170;
const REPULSION_STRENGTH = 3.4;
const CONSTELLATION_RADIUS = 195;
const SPOTLIGHT_RADIUS = 290;
const MAX_ACTIVE_LINKS = 10;

export function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let spacing = width >= 768 ? 86 : 94;
    let dots: GridDot[] = [];
    const ripples: ClickRipple[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      targetX: width * 0.5,
      targetY: height * 0.35,
      active: false,
      strength: 0
    };

    let rafId: number | null = null;
    let startTime = performance.now();
    let lastTime = startTime;

    const buildSparseRandomField = () => {
      spacing = width >= 768 ? 86 : 94;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      const nextDots: GridDot[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Skip ~28% of cells randomly so distribution stays light and organic
          if (Math.random() < 0.28) continue;

          const jitterX = (Math.random() - 0.5) * spacing * 0.72;
          const jitterY = (Math.random() - 0.5) * spacing * 0.72;
          const hx = offsetX + c * spacing + jitterX;
          const hy = offsetY + r * spacing + jitterY;

          nextDots.push({
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            energy: 0,
            baseRadius: 1.0 + Math.random() * 0.85,
            alphaScale: 0.45 + Math.random() * 0.55,
            stiffness: 0.032 + Math.random() * 0.058,
            damping: 0.77 + Math.random() * 0.11,
            repulsionScale: 0.65 + Math.random() * 0.85,
            driftRadius: 4 + Math.random() * 10,
            driftSpeedX: (0.25 + Math.random() * 0.75) * (Math.random() < 0.5 ? 1 : -1),
            driftSpeedY: (0.25 + Math.random() * 0.75) * (Math.random() < 0.5 ? 1 : -1),
            driftPhase: Math.random() * Math.PI * 2,
            appearDelay: Math.random() * 1900,
            appearDuration: 700 + Math.random() * 1100,
            twinkleSpeed: 0.35 + Math.random() * 0.95,
            twinklePhase: Math.random() * Math.PI * 2
          });
        }
      }

      dots = nextDots;
      startTime = performance.now();
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildSparseRandomField();
    };

    const drawStaticField = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        ctx.fillStyle = `rgba(168, 40, 83, ${(0.12 * dot.alphaScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dot.homeX, dot.homeY, dot.baseRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFrame = (now: number) => {
      const dtMs = Math.min(32, now - lastTime);
      const dtFactor = dtMs / 16.6667;
      const elapsedMs = now - startTime;
      const elapsedSec = elapsedMs * 0.001;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate spotlight & pointer intensity
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.09 * dtFactor;
      pointer.x += (pointer.targetX - pointer.x) * 0.16 * dtFactor;
      pointer.y += (pointer.targetY - pointer.y) * 0.16 * dtFactor;

      // 1. Cursor Spotlight (subtle radial aura following pointer)
      if (pointer.strength > 0.01) {
        const spotlight = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          SPOTLIGHT_RADIUS
        );
        spotlight.addColorStop(0, `rgba(233, 182, 71, ${0.12 * pointer.strength})`);
        spotlight.addColorStop(0.4, `rgba(168, 40, 83, ${0.06 * pointer.strength})`);
        spotlight.addColorStop(0.78, `rgba(248, 232, 238, ${0.045 * pointer.strength})`);
        spotlight.addColorStop(1, 'rgba(253, 246, 248, 0)');

        ctx.fillStyle = spotlight;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, SPOTLIGHT_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }

      // Advance click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.age += dtMs;
        const progress = Math.min(1, ripple.age / ripple.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        ripple.radius = 8 + eased * ripple.maxRadius;

        if (progress >= 1) {
          ripples.splice(i, 1);
        }
      }

      const activeNodes: { dot: GridDot; dist: number; visibility: number }[] = [];
      const repRadiusSq = REPULSION_RADIUS * REPULSION_RADIUS;
      const constRadiusSq = CONSTELLATION_RADIUS * CONSTELLATION_RADIUS;

      // 2. Autonomous varied-speed drift + Magnetic Repulsion + Spring Physics + Ripple Wave
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        // Each dot moves smoothly at its own individual speed around its anchor
        const anchorX =
          dot.homeX + Math.sin(elapsedSec * dot.driftSpeedX + dot.driftPhase) * dot.driftRadius;
        const anchorY =
          dot.homeY + Math.cos(elapsedSec * dot.driftSpeedY + dot.driftPhase * 1.3) * dot.driftRadius;

        let ax = (anchorX - dot.x) * dot.stiffness;
        let ay = (anchorY - dot.y) * dot.stiffness;
        let targetEnergy = 0;

        // Random staggered appearance + soft breathing cycle
        const appearRaw = Math.max(
          0,
          Math.min(1, (elapsedMs - dot.appearDelay) / dot.appearDuration)
        );
        const appearEase = appearRaw * appearRaw * (3 - 2 * appearRaw);
        const twinkle =
          0.32 + 0.68 * (0.5 + 0.5 * Math.sin(elapsedSec * dot.twinkleSpeed + dot.twinklePhase));
        const visibility = appearEase * twinkle;

        if (pointer.strength > 0.02 && appearEase > 0.05) {
          const dx = dot.x - pointer.targetX;
          const dy = dot.y - pointer.targetY;
          const distSq = dx * dx + dy * dy;

          if (distSq < repRadiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / REPULSION_RADIUS;
            const force =
              falloff * falloff * REPULSION_STRENGTH * dot.repulsionScale * pointer.strength;
            ax += (dx / dist) * force;
            ay += (dy / dist) * force;
            targetEnergy = Math.max(targetEnergy, falloff * pointer.strength);
          }

          if (distSq < constRadiusSq) {
            const dist = Math.sqrt(distSq);
            activeNodes.push({ dot, dist, visibility });
          }
        }

        // Physical wave impulse from expanding click ripples
        for (let r = 0; r < ripples.length; r++) {
          const ripple = ripples[r];
          const dx = dot.x - ripple.x;
          const dy = dot.y - ripple.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const waveDelta = Math.abs(dist - ripple.radius);

          if (waveDelta < 30 && dist > 0.001) {
            const fade = 1 - ripple.age / ripple.duration;
            const waveBand = 1 - waveDelta / 30;
            const impulse = waveBand * fade * 1.35 * dot.repulsionScale;
            ax += (dx / dist) * impulse;
            ay += (dy / dist) * impulse;
            targetEnergy = Math.max(targetEnergy, waveBand * fade * 0.85);
          }
        }

        dot.vx = (dot.vx + ax * dtFactor) * Math.pow(dot.damping, dtFactor);
        dot.vy = (dot.vy + ay * dtFactor) * Math.pow(dot.damping, dtFactor);
        dot.x += dot.vx * dtFactor;
        dot.y += dot.vy * dtFactor;
        dot.energy += (targetEnergy - dot.energy) * 0.16 * dtFactor;

        // Draw dot with softer transparency & random lifecycle visibility
        const e = Math.min(1, dot.energy);
        const radius = dot.baseRadius + e * 1.15;
        const baseAlpha = (0.095 * visibility + e * 0.36) * dot.alphaScale;

        if (baseAlpha > 0.008) {
          const rCol = Math.round(168 + (233 - 168) * e);
          const gCol = Math.round(40 + (182 - 40) * e);
          const bCol = Math.round(83 + (71 - 83) * e);

          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${baseAlpha})`;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Interactive Constellation / Network Lines (subtle transparency)
      if (pointer.strength > 0.03 && activeNodes.length > 0) {
        activeNodes.sort((a, b) => a.dist - b.dist);
        const nearest = activeNodes.slice(0, MAX_ACTIVE_LINKS);
        const maxLinkDist = spacing * 1.75;

        // Node-to-node links
        ctx.lineWidth = 0.7;
        for (let i = 0; i < nearest.length; i++) {
          const a = nearest[i];
          for (let j = i + 1; j < nearest.length; j++) {
            const b = nearest[j];
            const dx = a.dot.x - b.dot.x;
            const dy = a.dot.y - b.dot.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < maxLinkDist) {
              const visFactor = Math.min(a.visibility, b.visibility) * 0.65 + 0.35;
              const linkAlpha =
                (1 - d / maxLinkDist) *
                (1 - Math.max(a.dist, b.dist) / CONSTELLATION_RADIUS) *
                0.18 *
                visFactor *
                pointer.strength;
              if (linkAlpha > 0.008) {
                ctx.strokeStyle = `rgba(168, 40, 83, ${linkAlpha})`;
                ctx.beginPath();
                ctx.moveTo(a.dot.x, a.dot.y);
                ctx.lineTo(b.dot.x, b.dot.y);
                ctx.stroke();
              }
            }
          }
        }

        // Pointer-to-node constellation threads
        ctx.lineWidth = 0.85;
        for (let i = 0; i < nearest.length; i++) {
          const item = nearest[i];
          const closeness = 1 - item.dist / CONSTELLATION_RADIUS;
          const visFactor = item.visibility * 0.6 + 0.4;
          const alpha = Math.pow(closeness, 1.45) * 0.28 * visFactor * pointer.strength;
          if (alpha > 0.008) {
            const grad = ctx.createLinearGradient(
              pointer.x,
              pointer.y,
              item.dot.x,
              item.dot.y
            );
            grad.addColorStop(0, `rgba(233, 182, 71, ${alpha})`);
            grad.addColorStop(1, `rgba(168, 40, 83, ${alpha * 0.8})`);
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(item.dot.x, item.dot.y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw Click Ripples (concentric gold & rose expanding rings)
      for (let i = 0; i < ripples.length; i++) {
        const ripple = ripples[i];
        const progress = ripple.age / ripple.duration;
        const fade = Math.pow(1 - progress, 1.65);

        // Outer gold ring
        ctx.strokeStyle = `rgba(233, 182, 71, ${0.46 * fade})`;
        ctx.lineWidth = Math.max(0.55, 1.5 * (1 - progress * 0.55));
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner trailing rose ring
        if (ripple.radius > 14) {
          ctx.strokeStyle = `rgba(168, 40, 83, ${0.26 * fade})`;
          ctx.lineWidth = Math.max(0.45, 1.0 * (1 - progress * 0.5));
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, ripple.radius * 0.72, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Brief origin flash glow
        if (progress < 0.3) {
          const originAlpha = (1 - progress / 0.3) * 0.2;
          const flashGrad = ctx.createRadialGradient(
            ripple.x,
            ripple.y,
            0,
            ripple.x,
            ripple.y,
            32
          );
          flashGrad.addColorStop(0, `rgba(233, 182, 71, ${originAlpha})`);
          flashGrad.addColorStop(1, 'rgba(233, 182, 71, 0)');
          ctx.fillStyle = flashGrad;
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, 32, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawStaticField();
        return;
      }
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;

      if (ripples.length >= 6) {
        ripples.shift();
      }
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: width >= 768 ? 210 : 165,
        age: 0,
        duration: 840
      });
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      stopLoop();
      startLoop();
    };

    resizeCanvas();
    startLoop();

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}
