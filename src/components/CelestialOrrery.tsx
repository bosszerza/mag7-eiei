import { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ALL_STOCKS } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';

interface CelestialOrreryProps {
  activeStock: StockProfile | null;
  onActiveStockChange: (stock: StockProfile | null) => void;
  onSelectStock?: (stock: StockProfile) => void;
}

const ORBIT_LOGO_MAP: Record<StockTicker, string> = {
  NVDA: '/assets/logo-nvda.webp',
  AAPL: '/assets/lgo-aapl.webp',
  MSFT: '/assets/logo-msft.webp',
  GOOGL: '/assets/logo-googl.webp',
  AMZN: '/assets/logo-amzn.webp',
  META: '/assets/logo-meta.webp',
  TSLA: '/assets/logo-tsla.webp',
};

const GOLD_TILT_DEG = -11;
const SILVER_TILT_DEG = 9;
const ORBIT_PERIOD_SEC = 35;

export function CelestialOrrery({
  activeStock,
  onActiveStockChange,
  onSelectStock,
}: CelestialOrreryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef<number>(0.35);
  const speedRef = useRef<number>(1);
  const pausedRef = useRef<boolean>(false);

  const [radii, setRadii] = useState<{ rx: number; ry: number }>({
    rx: 440,
    ry: 120,
  });
  const radiiRef = useRef(radii);
  radiiRef.current = radii;

  const activeTickerRef = useRef<StockTicker | null>(null);
  activeTickerRef.current = activeStock?.ticker ?? null;
  pausedRef.current = Boolean(activeStock);

  // Responsive orbital radii
  useEffect(() => {
    const updateRadii = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const rx = w < 640 ? Math.min(w * 0.42, 220) : Math.min(w * 0.41, 510);
      const ry = w < 640 ? Math.min(h * 0.12, 84) : Math.min(h * 0.15, 138);
      setRadii({ rx, ry });
    };

    updateRadii();
    window.addEventListener('resize', updateRadii);
    return () => window.removeEventListener('resize', updateRadii);
  }, []);

  // Pseudo-3D orbital animation loop (~35s period, smooth hover deceleration)
  useEffect(() => {
    const omega = (Math.PI * 2) / ORBIT_PERIOD_SEC;
    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetSpeed = pausedRef.current ? 0 : 1;
      speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 7);
      angleRef.current = (angleRef.current + omega * speedRef.current * dt) % (Math.PI * 2);

      const { rx, ry } = radiiRef.current;
      const currentActive = activeTickerRef.current;

      ALL_STOCKS.forEach((stock, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;

        const baseAngle = (idx / ALL_STOCKS.length) * Math.PI * 2;
        const theta = angleRef.current + baseAngle;

        const tiltDeg = idx % 2 === 0 ? GOLD_TILT_DEG : SILVER_TILT_DEG;
        const tiltRad = (tiltDeg * Math.PI) / 180;

        const lx = rx * Math.cos(theta);
        const ly = ry * Math.sin(theta);

        const x = lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
        const y = lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad);

        const depth = Math.sin(theta); // -1 (back) .. +1 (front)
        const norm = (depth + 1) / 2;
        const isHovered = currentActive === stock.ticker;

        const baseScale = 0.72 + norm * (1.15 - 0.72);
        const scale = isHovered ? Math.max(baseScale, 1.15) * 1.12 : baseScale;
        const blur = isHovered ? 0 : depth < 0 ? -depth * 0.7 : 0;
        const opacity = isHovered ? 1 : 0.86 + norm * 0.14;
        const zIndex = isHovered ? 45 : depth >= 0 ? 30 : 10;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`;
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const { rx, ry } = radii;
  const svgPad = 40;
  const svgW = rx * 2 + svgPad * 2;
  const svgH = Math.max(ry * 2 + 180, 320);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {/* Split-Depth Back-Half SVG Rings (z-10, behind Statue z-20) */}
      <svg
        width={svgW}
        height={svgH}
        viewBox={`${-svgW / 2} ${-svgH / 2} ${svgW} ${svgH}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[56%] left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <g transform={`rotate(${GOLD_TILT_DEG})`}>
          <path
            d={`M ${-rx} 0 A ${rx} ${ry} 0 0 1 ${rx} 0`}
            fill="none"
            stroke="#D4B475"
            strokeWidth="1.35"
            strokeOpacity="0.65"
          />
        </g>
        <g transform={`rotate(${SILVER_TILT_DEG})`}>
          <path
            d={`M ${-rx} 0 A ${rx} ${ry} 0 0 1 ${rx} 0`}
            fill="none"
            stroke="#B4BDC9"
            strokeWidth="1.2"
            strokeOpacity="0.62"
          />
        </g>
      </svg>

      {/* Split-Depth Front-Half SVG Rings (z-25, in front of Statue z-20) */}
      <svg
        width={svgW}
        height={svgH}
        viewBox={`${-svgW / 2} ${-svgH / 2} ${svgW} ${svgH}`}
        aria-hidden="true"
        className="pointer-events-none absolute top-[56%] left-1/2 z-25 -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <g transform={`rotate(${GOLD_TILT_DEG})`}>
          <path
            d={`M ${rx} 0 A ${rx} ${ry} 0 0 1 ${-rx} 0`}
            fill="none"
            stroke="#D4B475"
            strokeWidth="1.5"
            strokeOpacity="0.88"
          />
        </g>
        <g transform={`rotate(${SILVER_TILT_DEG})`}>
          <path
            d={`M ${rx} 0 A ${rx} ${ry} 0 0 1 ${-rx} 0`}
            fill="none"
            stroke="#B4BDC9"
            strokeWidth="1.35"
            strokeOpacity="0.85"
          />
        </g>
      </svg>

      {/* Orbiting 3D Logos centered at top: 56% */}
      <div className="pointer-events-none absolute top-[56%] left-1/2 h-0 w-0">
        {ALL_STOCKS.map((stock, idx) => {
          const isHovered = activeStock?.ticker === stock.ticker;
          const logoSrc = ORBIT_LOGO_MAP[stock.ticker];

          return (
            <div
              key={stock.ticker}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="pointer-events-auto absolute top-0 left-0 will-change-transform"
              style={{
                transition: 'filter 180ms ease-out',
              }}
            >
              <button
                type="button"
                aria-label={`เลือกดูข้อมูล ${stock.name} (${stock.ticker})`}
                onClick={() => onSelectStock?.(stock)}
                onMouseEnter={() => onActiveStockChange(stock)}
                onFocus={() => onActiveStockChange(stock)}
                onMouseLeave={() => onActiveStockChange(null)}
                onBlur={() => onActiveStockChange(null)}
                className="group relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 sm:h-24 sm:w-24"
              >
                {/* 3D WebP Logo */}
                <img
                  src={logoSrc}
                  alt={`${stock.name} 3D Logo`}
                  draggable={false}
                  className="h-full w-full object-contain transition-all duration-250 select-none"
                  style={{
                    filter: isHovered
                      ? `drop-shadow(0 12px 28px ${stock.brandColor}88)`
                      : 'drop-shadow(0 10px 18px rgba(15, 23, 42, 0.16))',
                  }}
                />

                {/* Compact Floating Frosted Glass Tooltip */}
                <div
                  aria-hidden={!isHovered}
                  className={`pointer-events-none absolute bottom-[108%] left-1/2 z-50 w-[230px] -translate-x-1/2 rounded-2xl border border-white/80 bg-white/90 px-3.5 py-2.5 text-left shadow-xl backdrop-blur-xl transition-all duration-200 ${
                    isHovered
                      ? 'translate-y-0 scale-100 opacity-100'
                      : 'translate-y-2 scale-95 opacity-0'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="font-display text-xs font-extrabold"
                        style={{
                          color:
                            stock.brandColor === '#555555'
                              ? '#0F172A'
                              : stock.brandColor,
                        }}
                      >
                        {stock.ticker}
                      </span>
                      <span className="truncate text-[11px] font-semibold text-slate-700">
                        {stock.shortName}
                      </span>
                    </div>

                    {stock.hasUpdateToday && (
                      <span className="relative flex h-2 w-2 shrink-0" title="อัปเดตวันนี้">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">
                    <Sparkles
                      className="mr-1 inline h-3 w-3 align-text-top"
                      style={{ color: stock.brandColor }}
                    />
                    {stock.hoverTeaser}
                  </p>

                  <div className="mt-1.5 flex items-center justify-end text-[10px] font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1">
                      เลื่อนลงดูวิเคราะห์
                      <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
