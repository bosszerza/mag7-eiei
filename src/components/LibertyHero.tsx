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
  { id: 1, left: '16%', top: '34%', size: 6, delay: 0, duration: 5.2, driftX: -10 },
  { id: 2, left: '24%', top: '24%', size: 4, delay: 0.9, duration: 6.1, driftX: 8 },
  { id: 3, left: '78%', top: '26%', size: 7, delay: 0.4, duration: 5.6, driftX: 12 },
  { id: 4, left: '84%', top: '39%', size: 5, delay: 1.5, duration: 6.5, driftX: -8 },
  { id: 5, left: '12%', top: '48%', size: 4, delay: 2.1, duration: 5.8, driftX: 10 },
  { id: 6, left: '88%', top: '50%', size: 6, delay: 1.1, duration: 6.0, driftX: -12 },
  { id: 7, left: '30%', top: '56%', size: 5, delay: 0.6, duration: 5.4, driftX: -6 },
  { id: 8, left: '72%', top: '54%', size: 4, delay: 1.8, duration: 6.3, driftX: 9 },
  { id: 9, left: '42%', top: '16%', size: 5, delay: 0.3, duration: 4.9, driftX: 6 },
  { id: 10, left: '62%', top: '20%', size: 4, delay: 1.4, duration: 5.7, driftX: -7 },
  { id: 11, left: '20%', top: '65%', size: 4, delay: 2.4, duration: 6.4, driftX: 8 },
  { id: 12, left: '79%', top: '66%', size: 5, delay: 0.8, duration: 5.9, driftX: -10 },
];

export function LibertyHero({ activeStock }: LibertyHeroProps) {
  const navigate = useNavigate();
  const [torchOpen, setTorchOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const glowColor = activeStock ? activeStock.brandColor : '#CBD5E1';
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
    <div className="relative flex w-full flex-col items-center justify-center select-none">
      {/* Stage Container matching 3:4 portrait proportion of liberty-wings.png */}
      <div className="relative flex w-full max-w-[400px] items-center justify-center sm:max-w-[430px] lg:max-w-[450px]">
        {/* Micro-interaction #2: Dynamic Wing Glow (Dual Layered Radial Aura) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-[22%] left-1/2 -z-10 h-[310px] w-[360px] -translate-x-1/2 rounded-full blur-[64px] transition-colors duration-700 sm:h-[350px] sm:w-[420px]"
          animate={{
            scale: isHighlighted ? 1.12 : 0.94,
            opacity: isHighlighted ? 0.42 : 0.22,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          style={{
            background: `radial-gradient(circle at 50% 45%, ${glowColor} 0%, ${glowColor}55 42%, transparent 72%)`,
          }}
        />

        {/* Secondary crisp inner wing halo */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-1/2 -z-10 h-[220px] w-[320px] -translate-x-1/2 rounded-full blur-[36px] transition-colors duration-500"
          animate={{
            scale: isHighlighted ? 1.06 : 0.9,
            opacity: isHighlighted ? 0.3 : 0.1,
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
                y: [0, -22, 0],
                x: [0, p.driftX, 0],
                opacity: isHighlighted ? [0.18, 0.78, 0.18] : [0.08, 0.32, 0.08],
                scale: [0.8, 1.25, 0.8],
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
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full"
        >
          <img
            src="/images/liberty-wings.png"
            alt="เทพีเสรีภาพติดปีกสีขาว MAG 7 THAI"
            className="mx-auto max-h-[520px] w-auto object-contain drop-shadow-[0_18px_32px_rgba(15,23,42,0.09)] lg:max-h-[560px]"
            draggable={false}
          />

          {/* Micro-interaction #4: Interactive Torch Hotspot */}
          <div
            ref={popoverRef}
            className="absolute z-30"
            style={{ left: '36.5%', top: '8.5%' }}
          >
            <motion.button
              type="button"
              onClick={() => setTorchOpen((prev) => !prev)}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.94 }}
              aria-label="เปิดสรุปภาพรวม 7 นางฟ้าประจำวัน"
              aria-expanded={torchOpen}
              className="group relative flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none"
            >
              {/* Concentric pulsing rings */}
              <span className="absolute inline-flex h-10 w-10 animate-ping rounded-full bg-amber-400/35 [animation-duration:2.4s]" />
              <span className="absolute inline-flex h-7 w-7 rounded-full bg-amber-300/40 blur-[2px] transition-all group-hover:scale-125 group-hover:bg-amber-400/60" />
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full border border-white/90 bg-gradient-to-tr from-amber-500 to-yellow-300 shadow-[0_0_16px_rgba(245,158,11,0.75)]">
                <Flame className="h-3 w-3 text-white" />
              </span>

              {/* Subtle floating label */}
              {!torchOpen && (
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-200/90 bg-white/92 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 shadow-sm backdrop-blur-md transition-all group-hover:-translate-y-0.5">
                  ภาพรวมวันนี้
                </span>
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

      {/* Subtle Dynamic Active Brand Pill beneath Liberty */}
      <div className="mt-2 flex h-7 items-center justify-center">
        <AnimatePresence mode="wait">
          {activeStock ? (
            <motion.div
              key={activeStock.ticker}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-2 rounded-full border bg-white/90 px-3.5 py-1 text-xs font-medium text-slate-700 shadow-xs backdrop-blur-md"
              style={{ borderColor: `${activeStock.brandColor}45` }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeStock.brandColor }}
              />
              <span className="font-display font-bold text-slate-900">
                {activeStock.ticker}
              </span>
              <span className="text-slate-400">•</span>
              <span className="max-w-[240px] truncate text-slate-600">
                {activeStock.sector}
              </span>
            </motion.div>
          ) : (
            <motion.p
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs font-medium tracking-wide text-slate-400"
            >
              เลือกหุ้น 1 ใน 7 นางฟ้าเพื่อเจาะลึกข้อมูลพื้นฐานและข่าว AI
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
