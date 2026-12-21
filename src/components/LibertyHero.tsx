import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Sparkles, X, ArrowRight } from 'lucide-react';
import { ALL_STOCKS, DAILY_OVERVIEW_SUMMARY } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';

interface LibertyHeroProps {
  activeStock: StockProfile | null;
}

type LoopMode = 'crossfade' | 'steady' | 'pingpong';

const LOOP_MODES: { id: LoopMode; label: string }[] = [
  { id: 'crossfade', label: '1. Crossfade' },
  { id: 'steady', label: '2. Steady (แสงนิ่ง)' },
  { id: 'pingpong', label: '3. Ping-Pong (หายใจ)' },
];

const VIDEO_FILTER_MAP: Record<StockTicker, string> = {
  NVDA: 'hue-rotate(0deg) saturate(1.15) brightness(1.06) contrast(1.08)',
  AAPL: 'hue-rotate(0deg) saturate(0.08) brightness(1.08) contrast(1.08)',
  MSFT: 'hue-rotate(105deg) saturate(1.1) brightness(1.06) contrast(1.08)',
  GOOGL: 'hue-rotate(120deg) saturate(1.15) brightness(1.06) contrast(1.08)',
  AMZN: 'hue-rotate(-68deg) saturate(1.25) brightness(1.06) contrast(1.08)',
  META: 'hue-rotate(135deg) saturate(1.25) brightness(1.06) contrast(1.08)',
  TSLA: 'hue-rotate(-95deg) saturate(1.3) brightness(1.06) contrast(1.08)',
};

const DEFAULT_VIDEO_FILTER =
  'hue-rotate(-55deg) saturate(0.95) brightness(1.06) contrast(1.08)';

function getVideoFilter(activeStock: StockProfile | null): string {
  if (!activeStock) return DEFAULT_VIDEO_FILTER;
  return VIDEO_FILTER_MAP[activeStock.ticker] ?? DEFAULT_VIDEO_FILTER;
}

const VIDEO_EDGE_MASK =
  'radial-gradient(ellipse 46% 52% at 50% 50%, black 72%, transparent 98%)';

export function LibertyHero({ activeStock }: LibertyHeroProps) {
  const navigate = useNavigate();
  const [torchOpen, setTorchOpen] = useState(false);
  const [loopMode, setLoopMode] = useState<LoopMode>('crossfade');
  const popoverRef = useRef<HTMLDivElement>(null);
  const refA = useRef<HTMLVideoElement>(null);
  const refB = useRef<HTMLVideoElement>(null);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!torchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTorchOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setTorchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [torchOpen]);

  // Manage 3 seamless video loop modes via requestAnimationFrame
  useEffect(() => {
    const vA = refA.current;
    const vB = refB.current;
    if (!vA || !vB) return;

    let rafId = 0;
    let cancelled = false;

    const getDuration = (v: HTMLVideoElement) =>
      Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 10.0;

    if (loopMode === 'pingpong') {
      vB.pause();
      vB.style.zIndex = '0';
      vB.style.opacity = '0';

      vA.style.zIndex = '1';
      vA.style.opacity = '1';
      vA.currentTime = 0.15;
      vA.play().catch(() => {});

      let direction: 'forward' | 'backward' = 'forward';
      let lastTime = performance.now();

      const tickPingPong = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;
        const dur = getDuration(vA);

        if (direction === 'forward') {
          if (vA.currentTime >= dur - 0.25) {
            direction = 'backward';
            vA.pause();
          }
        } else {
          vA.currentTime = Math.max(0.15, vA.currentTime - dt);
          if (vA.currentTime <= 0.2) {
            direction = 'forward';
            vA.play().catch(() => {});
          }
        }

        rafId = requestAnimationFrame(tickPingPong);
      };

      rafId = requestAnimationFrame(tickPingPong);
      return () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
      };
    }

    // Dual-video smoothstep crossfade engine ('crossfade' or 'steady')
    const start = loopMode === 'steady' ? 2.4 : 0.0;
    const fadeSec = 1.8;

    let active = vA;
    let standby = vB;
    let isFading = false;

    active.currentTime = start;
    active.style.zIndex = '1';
    active.style.opacity = '1';
    active.play().catch(() => {});

    standby.pause();
    standby.currentTime = start;
    standby.style.zIndex = '0';
    standby.style.opacity = '0';

    const tickCrossfade = () => {
      if (cancelled) return;
      const dur = getDuration(active);
      const end = loopMode === 'steady' ? Math.min(8.6, dur - 0.5) : dur;

      if (!isFading && active.currentTime >= end - fadeSec) {
        isFading = true;
        standby.currentTime = start;
        standby.style.zIndex = '2';
        standby.style.opacity = '0';
        standby.play().catch(() => {});
      }

      if (isFading) {
        const activeProgress = (active.currentTime - (end - fadeSec)) / fadeSec;
        const standbyProgress = (standby.currentTime - start) / fadeSec;
        const t = Math.min(1, Math.max(0, Math.max(activeProgress, standbyProgress)));
        const eased = t * t * (3 - 2 * t);
        standby.style.opacity = String(eased);

        if (t >= 1) {
          const prevActive = active;
          active = standby;
          standby = prevActive;

          active.style.zIndex = '1';
          active.style.opacity = '1';

          standby.pause();
          standby.style.zIndex = '0';
          standby.style.opacity = '0';
          isFading = false;
        }
      }

      rafId = requestAnimationFrame(tickCrossfade);
    };

    rafId = requestAnimationFrame(tickCrossfade);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [loopMode]);

  return (
    <div className="relative flex h-[520px] w-full items-center justify-center overflow-visible select-none sm:h-[620px] lg:h-[88dvh] lg:max-h-[800px]">
      {/* Aspect-locked 16:9 widescreen video wrapper (absolutely centered so it never expands the 1fr grid column) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute top-1/2 left-1/2 aspect-[16/9] h-full -translate-x-1/2 -translate-y-1/2"
      >
        {/* Single compositing wrapper: alpha-blends dual videos BEFORE mix-blend-multiply (zero double-darkening) */}
        <div
          className="pointer-events-none relative h-full w-full mix-blend-multiply"
          style={{
            filter: getVideoFilter(activeStock),
            transition: 'filter 0.4s ease',
            maskImage: VIDEO_EDGE_MASK,
            WebkitMaskImage: VIDEO_EDGE_MASK,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        >
          <video
            ref={refA}
            src="/videos/liberty-hero(2).mp4"
            muted
            playsInline
            preload="auto"
            aria-label="เทพีเสรีภาพติดปีกสีขาว MAG 7 THAI"
            className="absolute inset-0 h-full w-full object-contain"
          />
          <video
            ref={refB}
            src="/videos/liberty-hero(2).mp4"
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-contain"
            style={{ opacity: 0, zIndex: 0 }}
          />
        </div>

        {/* Transparent Interactive Torch Hotspot */}
        <div
          ref={popoverRef}
          className="pointer-events-auto absolute z-30"
          style={{ left: '44.3%', top: '7.8%' }}
        >
          <motion.button
            type="button"
            onClick={() => setTorchOpen((prev) => !prev)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            aria-label="เปิดสรุปภาพรวม 7 นางฟ้าประจำวัน"
            aria-expanded={torchOpen}
            className="group relative flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent focus:outline-none"
          >
            {/* Subtle hover ring cue (invisible until hovered) */}
            <span className="pointer-events-none h-11 w-11 rounded-full border border-amber-400/0 transition-all duration-300 group-hover:border-amber-400/55 group-hover:shadow-[0_0_16px_rgba(245,158,11,0.35)]" />

            {/* Floating Compact Torch Callout Pill offset to the right of the torch */}
            {!torchOpen && (
              <div className="pointer-events-none absolute top-1/2 left-14 hidden -translate-y-1/2 flex-col rounded-2xl border border-slate-200/85 bg-white/92 px-3 py-1.5 text-left whitespace-nowrap shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)] backdrop-blur-md transition-transform duration-200 group-hover:translate-x-0.5 sm:flex">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                  <Flame className="h-3 w-3 text-amber-500" />
                  <span>คลิกดูภาพรวม 7 นางฟ้าวันนี้</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    เชิงบวก {DAILY_OVERVIEW_SUMMARY.positiveCount}
                  </span>
                  <span className="text-slate-300">/</span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    เฝ้าระวัง {DAILY_OVERVIEW_SUMMARY.cautionCount}
                  </span>
                </div>
              </div>
            )}
          </motion.button>

          {/* Glassmorphism Popover: Daily 7-Stock Pulse */}
          <AnimatePresence>
            {torchOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 6 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="absolute top-6 left-1/2 z-40 w-[300px] -translate-x-1/2 rounded-3xl border border-slate-200/80 bg-white/92 p-4 text-left shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:w-[340px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">
                        {DAILY_OVERVIEW_SUMMARY.dateLabel}
                      </p>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {DAILY_OVERVIEW_SUMMARY.headline}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTorchOpen(false)}
                    aria-label="ปิดสรุปภาพรวม"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Positive vs Caution pills */}
                <div className="mt-3 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    เชิงบวก {DAILY_OVERVIEW_SUMMARY.positiveCount} ตัว
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    เฝ้าระวัง {DAILY_OVERVIEW_SUMMARY.cautionCount} ตัว
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {DAILY_OVERVIEW_SUMMARY.summaryText}
                </p>

                {/* Quick clickable 7-stock status chips */}
                <div className="mt-3.5 grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-3">
                  {ALL_STOCKS.map((s) => (
                    <button
                      key={s.ticker}
                      type="button"
                      onClick={() => {
                        setTorchOpen(false);
                        navigate(`/stock/${s.ticker}`);
                      }}
                      className="group flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-left transition-colors hover:border-slate-200 hover:bg-white"
                    >
                      <div className="flex items-center gap-1.5">
                        <img
                          src={s.logoPath}
                          alt={s.ticker}
                          className="h-3.5 w-3.5 object-contain"
                        />
                        <span className="font-display text-xs font-bold text-slate-800">
                          {s.ticker}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                          s.dailySentiment === 'positive'
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {s.dailyStatusLabel}
                        <ArrowRight className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Compact Floating Mode Switcher Pill (Temporary Comparison UI) */}
      <div
        role="group"
        aria-label="เลือกโหมดการวนลูปวิดีโอ"
        className="pointer-events-auto absolute bottom-2 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200/85 bg-white/92 p-1 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.16)] backdrop-blur-md"
      >
        {LOOP_MODES.map((mode) => {
          const isActive = loopMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setLoopMode(mode.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
