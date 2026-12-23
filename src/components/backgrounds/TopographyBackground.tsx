import { useEffect, useRef } from 'react';

interface TopographyBackgroundProps {
  /** Base contour ink color (light mode uses crisp dark/tinted ink strokes) */
  color?: string;
  /** Subtle accent color when hovering a stock */
  accentColor?: string | null;
  /** Number of stacked topographic contour lines */
  lineCount?: number;
  /** Base stroke width in px */
  lineWidth?: number;
  /** Highlight every 5th line like a Swiss cartographic map */
  majorLines?: boolean;
  /** Drift animation speed */
  speed?: number;
  /** Pause animation loop during page transitions */
  paused?: boolean;
  className?: string;
}

/**
 * React Bits-style Topography Background (lightMode ink edition)
 * Crisp animated cartographic contour lines on warm ivory paper,
 * reacting gently to cursor position and click ripples.
 */
export function TopographyBackground({
  color = '#64748B',
  accentColor = null,
  lineCount = 13,
  lineWidth = 1.0,
  majorLines = true,
  speed = 0.22,
  paused = false,
  className = '',
}: TopographyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef<string | null>(accentColor);
  const pausedRef = useRef<boolean>(paused);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
    const ripples: { x: number; y: number; born: number }[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointer.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.tx = 0.5;
      pointer.ty = 0.5;
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        born: time,
      });
      if (ripples.length > 4) ripples.shift();
    };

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
      if (Number.isNaN(num)) return [100, 116, 139];
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    // Smooth elevation field combining overlapping harmonic ridges
    const elevation = (nx: number, ny: number, t: number) => {
      const px = nx * 3.1;
      const py = ny * 2.3;
      let v =
        Math.sin(px + t * 0.45) * Math.cos(py - t * 0.32) * 0.55 +
        Math.sin(px * 1.7 - py * 1.2 + t * 0.28) * 0.28 +
        Math.cos(px * 0.75 + py * 1.9 - t * 0.22) * 0.22;

      // Soft cursor ridge lift
      const dx = nx - pointer.x;
      const dy = ny - pointer.y;
      const dist2 = dx * dx + dy * dy;
      v += Math.exp(-dist2 * 14) * (pointer.active ? 0.34 : 0.12);

      // Click contour ripples
      for (let i = 0; i < ripples.length; i++) {
        const r = ripples[i];
        const age = time - r.born;
        if (age > 0 && age < 2.6) {
          const rx = nx * width - r.x;
          const ry = ny * height - r.y;
          const d = Math.hypot(rx, ry);
          const front = age * 260;
          const wave = Math.exp(-Math.pow((d - front) / 70, 2)) * (1 - age / 2.6);
          v += wave * 0.22;
        }
      }

      return v;
    };

    let lastDrawTs = 0;

    const drawFrame = (now: number) => {
      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }

      if (pausedRef.current) {
        lastTs = now;
        return;
      }

      // Throttle to ~30fps: silky smooth for slow drift while cutting CPU usage in half
      if (lastDrawTs !== 0 && now - lastDrawTs < 33) {
        return;
      }
      lastDrawTs = now;

      const dt = Math.min(0.06, (now - lastTs) / 1000);
      lastTs = now;
      if (!prefersReduced) {
        time += dt * speed;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const baseRgb = hexToRgb(color);
      const tintRgb = accentRef.current ? hexToRgb(accentRef.current) : baseRgb;

      // Blend subtly toward active stock color (kept calm & editorial)
      const strokeR = Math.round(baseRgb[0] * 0.65 + tintRgb[0] * 0.35);
      const strokeG = Math.round(baseRgb[1] * 0.65 + tintRgb[1] * 0.35);
      const strokeB = Math.round(baseRgb[2] * 0.65 + tintRgb[2] * 0.35);

      const cols = Math.max(32, Math.floor(width / 34));
      const rows = Math.max(20, Math.floor(height / 34));
      const cellW = width / cols;
      const cellH = height / rows;

      // Sample elevation grid
      const grid = new Float32Array((cols + 1) * (rows + 1));
      for (let j = 0; j <= rows; j++) {
        const ny = j / rows;
        for (let i = 0; i <= cols; i++) {
          const nx = i / cols;
          grid[j * (cols + 1) + i] = elevation(nx, ny, time);
        }
      }

      const minLevel = -0.95;
      const maxLevel = 1.05;

      // Marching squares contour extraction
      const interp = (v1: number, v2: number, level: number) => {
        const diff = v2 - v1;
        if (Math.abs(diff) < 1e-6) return 0.5;
        return Math.max(0, Math.min(1, (level - v1) / diff));
      };

      for (let l = 0; l < lineCount; l++) {
        const ratio = l / Math.max(1, lineCount - 1);
        const level = minLevel + (maxLevel - minLevel) * ratio;
        const isMajor = majorLines && l % 5 === 0;

        // Fade edges subtly toward the center calm zone
        const alpha = isMajor ? 0.2 : 0.095;
        ctx.strokeStyle = `rgba(${strokeR}, ${strokeG}, ${strokeB}, ${alpha})`;
        ctx.lineWidth = isMajor ? lineWidth * 1.45 : lineWidth * 0.9;
        ctx.beginPath();

        for (let j = 0; j < rows; j++) {
          const y0 = j * cellH;
          const y1 = y0 + cellH;
          const rowOff = j * (cols + 1);
          const nextOff = rowOff + (cols + 1);

          for (let i = 0; i < cols; i++) {
            const x0 = i * cellW;
            const x1 = x0 + cellW;

            const vTL = grid[rowOff + i];
            const vTR = grid[rowOff + i + 1];
            const vBR = grid[nextOff + i + 1];
            const vBL = grid[nextOff + i];

            let idx = 0;
            if (vTL > level) idx |= 8;
            if (vTR > level) idx |= 4;
            if (vBR > level) idx |= 2;
            if (vBL > level) idx |= 1;

            if (idx === 0 || idx === 15) continue;

            const topX = x0 + interp(vTL, vTR, level) * cellW;
            const rightY = y0 + interp(vTR, vBR, level) * cellH;
            const bottomX = x0 + interp(vBL, vBR, level) * cellW;
            const leftY = y0 + interp(vTL, vBL, level) * cellH;

            const seg = (ax: number, ay: number, bx: number, by: number) => {
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
            };

            switch (idx) {
              case 1:
              case 14:
                seg(x0, leftY, bottomX, y1);
                break;
              case 2:
              case 13:
                seg(bottomX, y1, x1, rightY);
                break;
              case 3:
              case 12:
                seg(x0, leftY, x1, rightY);
                break;
              case 4:
              case 11:
                seg(topX, y0, x1, rightY);
                break;
              case 5:
                seg(x0, leftY, topX, y0);
                seg(bottomX, y1, x1, rightY);
                break;
              case 6:
              case 9:
                seg(topX, y0, bottomX, y1);
                break;
              case 7:
              case 8:
                seg(x0, leftY, topX, y0);
                break;
              case 10:
                seg(x0, leftY, bottomX, y1);
                seg(topX, y0, x1, rightY);
                break;
            }
          }
        }
        ctx.stroke();
      }

      // Soft radial ivory veil in the center so statue silhouette & word stay ultra-clean
      const veil = ctx.createRadialGradient(
        width * 0.5,
        height * 0.44,
        Math.min(width, height) * 0.08,
        width * 0.5,
        height * 0.44,
        Math.max(width, height) * 0.58,
      );
      veil.addColorStop(0, 'rgba(250, 249, 246, 0.52)');
      veil.addColorStop(0.55, 'rgba(250, 249, 246, 0.14)');
      veil.addColorStop(1, 'rgba(250, 249, 246, 0)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, width, height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick);

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
    };
  }, [color, lineCount, lineWidth, majorLines, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
