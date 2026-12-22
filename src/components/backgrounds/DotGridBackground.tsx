import { useEffect, useRef } from 'react';

interface DotGridBackgroundProps {
  /** Resting dot color (subtle editorial warm-slate on #FAF9F6) */
  baseColor?: string;
  /** Active color when cursor nears or shocks a dot */
  activeColor?: string | null;
  /** Dot radius/diameter in px */
  dotSize?: number;
  /** Gap between dot centers in px */
  gap?: number;
  /** Cursor push/highlight radius in px */
  proximity?: number;
  /** Click shockwave radius in px */
  shockRadius?: number;
  className?: string;
}

interface DotNode {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [148, 163, 184];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

/**
 * React Bits-style Dot Grid Background (light editorial edition)
 * Springy interactive dot matrix with cursor proximity swell and click shockwaves.
 */
export function DotGridBackground({
  baseColor = '#C6C4BC',
  activeColor = null,
  dotSize = 2.6,
  gap = 28,
  proximity = 155,
  shockRadius = 290,
  className = '',
}: DotGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeColorRef = useRef<string | null>(activeColor);

  useEffect(() => {
    activeColorRef.current = activeColor;
  }, [activeColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: DotNode[] = [];
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, vx: 0, vy: 0 };

    const buildGrid = () => {
      dots = [];
      const cols = Math.floor(width / gap) + 1;
      const rows = Math.floor(height / gap) + 1;
      const offsetX = (width - (cols - 1) * gap) / 2;
      const offsetY = (height - (rows - 1) * gap) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = offsetX + c * gap;
          const hy = offsetY + r * gap;
          dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.prevX > -5000) {
        pointer.vx = Math.max(-40, Math.min(40, nx - pointer.prevX));
        pointer.vy = Math.max(-40, Math.min(40, ny - pointer.prevY));
      }
      pointer.prevX = nx;
      pointer.prevY = ny;
      pointer.x = nx;
      pointer.y = ny;
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1 && dist < shockRadius) {
          const force = (1 - dist / shockRadius) * 14;
          d.vx += (dx / dist) * force;
          d.vy += (dy / dist) * force;
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const baseRgb = hexToRgb(baseColor);
      const activeRgb = hexToRgb(activeColorRef.current || '#1E293B');

      const spring = 0.085;
      const damping = 0.82;
      const baseRadius = dotSize / 2;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];

        // Cursor proximity push
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        let energy = 0;

        if (dist < proximity) {
          const falloff = 1 - dist / proximity;
          energy = falloff * falloff;
          if (dist > 0.01) {
            d.vx += (dx / dist) * energy * 1.45 + pointer.vx * energy * 0.08;
            d.vy += (dy / dist) * energy * 1.45 + pointer.vy * energy * 0.08;
          }
        }

        // Spring back to home
        d.vx += (d.hx - d.x) * spring;
        d.vy += (d.hy - d.y) * spring;
        d.vx *= damping;
        d.vy *= damping;
        d.x += d.vx;
        d.y += d.vy;

        const speedEnergy = Math.min(1, Math.hypot(d.vx, d.vy) * 0.18);
        const mix = Math.min(1, Math.max(energy, speedEnergy));

        const r = Math.round(baseRgb[0] + (activeRgb[0] - baseRgb[0]) * mix);
        const g = Math.round(baseRgb[1] + (activeRgb[1] - baseRgb[1]) * mix);
        const b = Math.round(baseRgb[2] + (activeRgb[2] - baseRgb[2]) * mix);
        const alpha = 0.42 + mix * 0.45;
        const radius = baseRadius * (1 + mix * 0.95);

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      pointer.vx *= 0.7;
      pointer.vy *= 0.7;

      rafId = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick);

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
    };
  }, [baseColor, dotSize, gap, proximity, shockRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
