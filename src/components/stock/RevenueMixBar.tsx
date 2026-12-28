import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { SegmentVisual } from '../SegmentVisual';
import { RollingNumber } from './RollingNumber';
import {
  getBrandTonalColor,
  getDisplayAccent,
  hexToRgba,
  MOTION_EASE,
} from './stockTheme';

interface RevenueMixBarProps {
  stock: StockProfile;
}

/**
 * Chapter 3 — Interactive Visual Revenue Exhibit (`#revenue`)
 * Pairs a sculptural spotlight pedestal (oversized % + bespoke SegmentVisual art)
 * with tactile interactive proportional bars.
 */
export function RevenueMixBar({ stock }: RevenueMixBarProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [stock.ticker]);

  const accent = getDisplayAccent(stock);
  const activeSeg = stock.revenueMix[activeIndex] ?? stock.revenueMix[0];

  if (!activeSeg) return null;

  return (
    <motion.section
      id="revenue"
      aria-label="สัดส่วนรายได้"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, ease: MOTION_EASE }}
      className="scroll-mt-24"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/75 pb-5">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span>03 / REVENUE ARCHITECTURE</span>
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            สัดส่วนรายได้ — เครื่องจักรทำเงินเบื้องหลังข่าว
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
            {stock.businessSummary}
          </p>
        </div>

        <span className="rounded-full border border-neutral-200/80 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-neutral-500">
          {stock.financials.latestPeriod}
        </span>
      </div>

      {/* Interactive 12-Column Visual Showcase Split */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
        {/* Left (5 cols): Sculptural Live Spotlight Pedestal */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-neutral-200/75 bg-[#FAF9F6] p-7 sm:p-9 lg:col-span-5">
          {/* Subtle Brand Corner Ambient Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(
                accent,
                0.12,
              )} 0%, transparent 70%)`,
            }}
          />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${stock.ticker}-${activeSeg.name}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: MOTION_EASE }}
              className="relative z-10 flex h-full flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <SegmentVisual
                    type={activeSeg.visualType}
                    color={accent}
                  />
                  <span
                    className={`tabular-nums-financial rounded-full px-3 py-1 text-xs font-bold ${
                      activeSeg.yoyGrowth.startsWith('+')
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
                    }`}
                  >
                    {activeSeg.yoyGrowth}
                  </span>
                </div>

                {/* Monumental Oversized Percentage */}
                <div className="mt-7 flex items-baseline gap-2.5">
                  <span
                    className="font-display text-6xl leading-none font-black tracking-tight sm:text-7xl lg:text-[80px]"
                    style={{ color: accent }}
                  >
                    <RollingNumber
                      value={activeSeg.share}
                      from={Math.max(0, activeSeg.share - 12)}
                      suffix="%"
                      duration={0.42}
                      triggerOnView={false}
                      resetKey={`${stock.ticker}-${activeSeg.name}`}
                    />
                  </span>
                  <span className="tabular-nums-financial text-base font-semibold text-neutral-400">
                    (${activeSeg.revenueB.toFixed(1)}B)
                  </span>
                </div>

                <h3 className="font-display mt-4 text-xl font-bold text-neutral-950">
                  {activeSeg.name}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-neutral-500">
                  {activeSeg.thaiName}
                </p>
              </div>

              <p className="mt-5 border-t border-neutral-200/75 pt-4 text-sm leading-relaxed text-neutral-600">
                {activeSeg.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right (7 cols): Tactile Proportional Revenue Rows */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div className="space-y-3">
            {stock.revenueMix.map((seg, idx) => {
              const isSelected = idx === activeIndex;
              const isPositiveGrowth = seg.yoyGrowth.startsWith('+');
              const barColor = getBrandTonalColor(stock, idx);

              return (
                <button
                  key={seg.name}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className={`group relative w-full cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 sm:px-5 ${
                    isSelected
                      ? 'border-neutral-300/90 bg-[#FAF9F6]'
                      : 'border-transparent bg-white hover:border-neutral-200/75 hover:bg-[#FAF9F6]/60'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-3 left-0 w-[3px] rounded-r-full"
                      style={{ backgroundColor: accent }}
                    />
                  )}

                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-display text-sm font-bold text-neutral-950 sm:text-[15px]">
                        {seg.name}
                      </span>
                      <span className="text-xs text-neutral-500">
                        {seg.thaiName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`tabular-nums-financial rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          isPositiveGrowth
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {seg.yoyGrowth}
                      </span>
                      <span className="tabular-nums-financial text-xs text-neutral-400">
                        ${seg.revenueB.toFixed(1)}B
                      </span>
                      <span className="tabular-nums-financial font-display min-w-[40px] text-right text-sm font-extrabold text-neutral-950">
                        {seg.share}%
                      </span>
                    </div>
                  </div>

                  {/* Animated Brand-Tonal Bar */}
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <motion.div
                      initial={{ width: '0%' }}
                      whileInView={{ width: `${Math.max(3, seg.share)}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.08,
                        ease: MOTION_EASE,
                      }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Editorial Insight Note */}
          <div className="mt-6 flex items-start gap-3 border-t border-neutral-200/75 pt-5 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <span className="font-semibold text-neutral-950">
                {stock.revenueHighlightTitle}
              </span>
              {' — '}
              <span>{stock.revenueHighlightBody}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
