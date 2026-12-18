import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Sparkles, X, ArrowRight } from 'lucide-react';
import { ALL_STOCKS, DAILY_OVERVIEW_SUMMARY } from '../data/stocks';
import type { StockProfile } from '../types/stock';

interface LibertyHeroProps {
  activeStock: StockProfile | null;
}

interface FloatingParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
}

const AMBIENT_PARTICLES: FloatingParticle[] = [
  { id: 1, left: '14%', top: '34%', size: 6, delay: 0, duration: 5.2, driftX: -10 },
  { id: 2, left: '22%', top: '24%', size: 4, delay: 0.9, duration: 6.1, driftX: 8 },
  { id: 3, left: '78%', top: '25%', size: 7, delay: 0.4, duration: 5.6, driftX: 12 },
  { id: 4, left: '86%', top: '37%', size: 5, delay: 1.5, duration: 6.5, driftX: -8 },
  { id: 5, left: '10%', top: '46%', size: 4, delay: 2.1, duration: 5.8, driftX: 10 },
  { id: 6, left: '90%', top: '48%', size: 6, delay: 1.1, duration: 6.0, driftX: -12 },
  { id: 7, left: '28%', top: '53%', size: 5, delay: 0.6, duration: 5.4, driftX: -6 },
  { id: 8, left: '72%', top: '52%', size: 4, delay: 1.8, duration: 6.3, driftX: 9 },
  { id: 9, left: '42%', top: '16%', size: 5, delay: 0.3, duration: 4.9, driftX: 6 },
  { id: 10, left: '62%', top: '19%', size: 4, delay: 1.4, duration: 5.7, driftX: -7 },
  { id: 11, left: '19%', top: '61%', size: 4, delay: 2.4, duration: 6.4, driftX: 8 },
  { id: 12, left: '81%', top: '60%', size: 5, delay: 0.8, duration: 5.9, driftX: -10 },
  { id: 13, left: '34%', top: '39%', size: 5, delay: 1.2, duration: 5.5, driftX: -8 },
  { id: 14, left: '66%', top: '38%', size: 5, delay: 0.5, duration: 5.8, driftX: 8 },
];

export function LibertyHero({ activeStock }: LibertyHeroProps) {
  const navigate = useNavigate();
  const [torchOpen, setTorchOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const glowColor = activeStock ? activeStock.brandColor : '#94A3B8';
  const isHighlighted = Boolean(activeStock);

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

  return (
    <div className="relative flex w-full items-end justify-center overflow-visible select-none">
      {/* Aspect-locked 3:4 wrapper keeps percentage hotspots locked to the image at all viewports */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[3/4] w-full max-w-[min(112%,calc(93dvh*0.75),690px)]"
      >
        {/* Micro-interaction #2: Dynamic Wing Glow (Wide Radial Aura Behind Wings) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-[34%] left-1/2 -z-10 h-[56%] w-[135%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[58px] transition-colors duration-700"
          animate={{
            scale: isHighlighted ? 1.08 : 0.94,
            opacity: isHighlighted ? 0.52 : 0.2,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          style={{
            background: `radial-gradient(ellipse at 50% 48%, ${glowColor} 0%, ${glowColor}66 44%, transparent 74%)`,
          }}
        />

        {/* Secondary crisp inner wing halo for crisp color saturation behind white feathers */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-[33%] left-1/2 -z-10 h-[38%] w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[34px] transition-colors duration-500"
          animate={{
            scale: isHighlighted ? 1.04 : 0.9,
            opacity: isHighlighted ? 0.38 : 0.08,
          }}
          transition={{ duration: 0.45 }}
          style={{
            background: `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%)`,
          }}
        />

        {/* Micro-interaction #2: Subtle Ambient Floating Particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          {AMBIENT_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full transition-colors duration-700"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: isHighlighted ? glowColor : '#94A3B8',
                boxShadow: isHighlighted
                  ? `0 0 12px 2px ${glowColor}99`
                  : '0 0 8px 1px rgba(148, 163, 184, 0.35)',
              }}
              animate={{
                y: [0, -20, 0],
                x: [0, p.driftX, 0],
                opacity: isHighlighted ? [0.22, 0.82, 0.22] : [0.08, 0.3, 0.08],
                scale: [0.85, 1.25, 0.85],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Statue of Liberty with White Angel Wings */}
        <img
          src="/images/liberty-wings.png"
          alt="เทพีเสรีภาพติดปีกสีขาว MAG 7 THAI"
          className="relative z-10 block h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(15,23,42,0.08)]"
          draggable={false}
        />

        {/* Micro-interaction #4: Interactive Torch Hotspot (Locked at 36.8%, 8.2%) */}
        <div
          ref={popoverRef}
          className="absolute z-30"
          style={{ left: '36.8%', top: '8.2%' }}
        >
          <motion.button
            type="button"
            onClick={() => setTorchOpen((prev) => !prev)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.94 }}
            aria-label="เปิดสรุปภาพรวม 7 นางฟ้าประจำวัน"
            aria-expanded={torchOpen}
            className="group relative flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none"
          >
            {/* Concentric warm golden pulsing rings */}
            <span className="absolute inline-flex h-11 w-11 animate-ping rounded-full bg-amber-400/40 [animation-duration:2.4s]" />
            <span className="absolute inline-flex h-8 w-8 rounded-full bg-amber-300/45 blur-[3px] transition-all group-hover:scale-125 group-hover:bg-amber-400/65" />
            <span className="relative flex h-5 w-5 items-center justify-center rounded-full border border-white/95 bg-gradient-to-tr from-amber-500 to-yellow-300 shadow-[0_0_18px_rgba(245,158,11,0.85)]">
              <Flame className="h-3 w-3 text-white" />
            </span>

            {/* Floating Compact Torch Callout Pill offset to the right of the flame */}
            {!torchOpen && (
              <div className="pointer-events-none absolute top-1/2 left-8 hidden -translate-y-1/2 flex-col rounded-2xl border border-slate-200/85 bg-white/92 px-3 py-1.5 text-left whitespace-nowrap shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)] backdrop-blur-md transition-transform duration-200 group-hover:translate-x-0.5 sm:flex">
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
    </div>
  );
}
