import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Calendar, Lightbulb, Sparkles } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { parseThaiShortDate } from '../../utils/thaiDate';
import { SegmentVisual } from '../SegmentVisual';
import { RollingMetricText, RollingNumber } from './RollingNumber';
import {
  getBrandTonalColor,
  getDisplayAccent,
  hexToRgba,
  MOTION_EASE,
} from './stockTheme';

interface EditorialContextSectionProps {
  stock: StockProfile;
}

function getDaysUntil(dateStr: string): number | null {
  const target = parseThaiShortDate(dateStr);
  if (target.getTime() === 0) return null;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  return Math.round(
    (target.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24),
  );
}

/**
 * Masked Slide-Up Reveal: lifts headings cleanly from behind a 1px architectural baseline.
 */
function MaskedHeadingReveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.62, delay, ease: MOTION_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Section 4 — Context & Fundamentals: Marble Hairline Editorial (`#context`)
 * Light gallery stone surface (#F8F8F7), 1px hairline borders, zero dark blocks.
 * Houses Key Catalysts Calendar (#events), Revenue Architecture (#revenue), and
 * Financial Monograph & Quarterly Chart (#financials).
 */
export function EditorialContextSection({ stock }: EditorialContextSectionProps) {
  const accent = getDisplayAccent(stock);

  // --- Events State ---
  const sortedEvents = useMemo(() => {
    return [...stock.events].sort(
      (a, b) =>
        parseThaiShortDate(a.date).getTime() -
        parseThaiShortDate(b.date).getTime(),
    );
  }, [stock.events]);

  const [selectedEventId, setSelectedEventId] = useState<string>(
    sortedEvents[0]?.id ?? '',
  );

  // --- Revenue Mix Active Spotlight State ---
  const [activeSegIndex, setActiveSegIndex] = useState(0);

  useEffect(() => {
    setSelectedEventId(sortedEvents[0]?.id ?? '');
    setActiveSegIndex(0);
  }, [stock.ticker, sortedEvents]);

  const activeEvent =
    sortedEvents.find((ev) => ev.id === selectedEventId) ?? sortedEvents[0];
  const daysLeft = activeEvent ? getDaysUntil(activeEvent.date) : null;

  const activeSeg = stock.revenueMix[activeSegIndex] ?? stock.revenueMix[0];

  // --- Financials Computed Values ---
  const { financials, analystConsensus, marketData, price } = stock;
  const week52Range = marketData.week52High - marketData.week52Low;
  const pricePositionPct = Math.min(
    100,
    Math.max(0, ((price - marketData.week52Low) / (week52Range || 1)) * 100),
  );
  const isUpsidePositive = analystConsensus.upsidePercent >= 0;
  const maxQuarterRevenue = Math.max(
    ...financials.quarters.map((q) => q.revenue),
    1,
  );

  const monumentalMetrics = [
    {
      id: 'marketCap',
      label: 'Market Capitalization',
      thaiLabel: 'มูลค่าตลาดรวม',
      raw: stock.marketCap,
      sub: `~${(stock.marketImpact?.sp500Weight ?? 3.5).toFixed(1)}% ของดัชนี S&P 500`,
      highlight: true,
    },
    {
      id: 'peRatio',
      label: 'Price / Earnings',
      thaiLabel: 'อัตราส่วน P/E',
      raw: stock.peRatio,
      sub: `อัตราเงินปันผล ${stock.dividendYield}`,
      highlight: false,
    },
    {
      id: 'revGrowth',
      label: 'Revenue Expansion',
      thaiLabel: 'การเติบโตรายได้',
      raw: financials.totalRevenueYoY,
      sub: `รายได้ไตรมาสล่าสุด ${financials.totalRevenue}`,
      highlight: false,
    },
  ];

  const quarterlyKpis = [
    {
      id: 'revenue',
      label: 'รายได้รวม (Revenue)',
      raw: financials.totalRevenue,
      delta: financials.totalRevenueYoY,
    },
    {
      id: 'netIncome',
      label: 'กำไรสุทธิ (Net Income)',
      raw: financials.netIncome,
      delta: financials.netIncomeYoY,
    },
    {
      id: 'margin',
      label: financials.grossMarginLabel,
      raw: financials.grossMargin,
      delta: financials.grossMarginDelta,
    },
    {
      id: 'eps',
      label: 'กำไรต่อหุ้น (EPS)',
      raw: financials.eps,
      delta: financials.epsYoY,
    },
  ];

  return (
    <section
      id="context"
      aria-label="บริบทและข้อมูลพื้นฐาน"
      className="relative z-20 scroll-mt-[69px] bg-[#F8F8F7]"
    >
      <div className="mx-auto max-w-[1200px] space-y-24 px-5 py-20 sm:px-8 sm:py-28 lg:space-y-32 lg:px-12">
        {/* ============================================================ */}
        {/* SUB-EXHIBIT A: ปฏิทินอีเวนต์สำคัญ (#events) — Light Marble   */}
        {/* ============================================================ */}
        {activeEvent && (
          <div id="events" className="scroll-mt-24">
            {/* Section Header with Masked Slide-up Reveal */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>03 / KEY CATALYSTS &amp; CALENDAR</span>
                </div>
                <MaskedHeadingReveal>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                    ปฏิทินอีเวนต์สำคัญที่ตลาดจับตา
                  </h2>
                </MaskedHeadingReveal>
              </div>

              {/* Animated Date Tabs with Framer Motion layoutId */}
              <LayoutGroup id={`marble-events-${stock.ticker}`}>
                <div
                  role="tablist"
                  aria-label="เลือกวันอีเวนต์"
                  className="flex flex-wrap items-center gap-1 rounded-full border border-neutral-200/80 bg-white/80 p-1"
                >
                  {sortedEvents.map((ev) => {
                    const isSelected = ev.id === activeEvent.id;
                    return (
                      <button
                        key={ev.id}
                        role="tab"
                        aria-selected={isSelected}
                        type="button"
                        onClick={() => setSelectedEventId(ev.id)}
                        className={`tabular-nums-financial relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'text-neutral-950'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="marbleEventTabPill"
                            transition={{
                              type: 'spring',
                              stiffness: 400,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full border border-neutral-200/90 bg-[#F7F7F6] shadow-[0_2px_8px_rgba(15,23,42,0.05)]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full transition-opacity"
                            style={{
                              backgroundColor: ev.isCritical ? '#E11D48' : accent,
                              opacity: isSelected || ev.isCritical ? 1 : 0.25,
                            }}
                          />
                          <span>
                            {ev.dayShort} {ev.monthShort}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>

            {/* Light Marble Architectural Calendar Panel (NO DARK BOX) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: MOTION_EASE }}
              className="mt-8 grid grid-cols-1 divide-y divide-neutral-200/80 border border-neutral-200/80 bg-white lg:grid-cols-12 lg:divide-x lg:divide-y-0"
            >
              {/* Left (4 cols): Sculptural Light Countdown Plinth */}
              <div className="relative flex flex-col justify-between p-7 sm:p-9 lg:col-span-4">
                <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] text-neutral-400 uppercase">
                  <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                  <span className="tabular-nums-financial">{activeEvent.date}</span>
                </div>

                <div className="my-6 flex items-baseline gap-3">
                  {daysLeft !== null && daysLeft > 0 ? (
                    <>
                      <span
                        className="font-editorial text-7xl leading-none font-semibold tracking-tight sm:text-8xl"
                        style={{ color: accent }}
                      >
                        <RollingNumber
                          value={daysLeft}
                          from={Math.max(0, daysLeft - 14)}
                          duration={0.5}
                          resetKey={`${stock.ticker}-${activeEvent.id}`}
                        />
                      </span>
                      <div className="flex flex-col">
                        <span className="font-display text-lg font-bold text-neutral-900">
                          วัน
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          นับถอยหลังสู่กำหนดการ
                        </span>
                      </div>
                    </>
                  ) : (
                    <span
                      className="font-editorial text-5xl font-semibold"
                      style={{ color: accent }}
                    >
                      {daysLeft === 0 ? 'วันนี้' : 'เร็วๆ นี้'}
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-400">
                  หมุดหมายถัดไปของ {stock.shortName}
                </p>
              </div>

              {/* Right (8 cols): Clean Event Narrative with Smooth Crossfade */}
              <div className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-8 lg:p-11">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${stock.ticker}-${activeEvent.id}`}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.28, ease: MOTION_EASE }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-neutral-200/80 bg-[#F7F7F6] px-3 py-0.5 text-[11px] font-semibold text-neutral-600">
                        {activeEvent.category}
                      </span>

                      {activeEvent.isCritical && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50/80 px-3 py-0.5 text-[11px] font-semibold text-rose-700">
                          <Sparkles className="h-3 w-3" />
                          <span>เหตุการณ์สำคัญที่ตลาดจับตา</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-4 text-xl leading-snug font-bold tracking-tight text-neutral-950 sm:text-2xl">
                      {activeEvent.title}
                    </h3>

                    <p className="mt-3 text-sm leading-[1.8] text-neutral-600 sm:text-[15px]">
                      {activeEvent.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SUB-EXHIBIT B: สัดส่วนรายได้ (#revenue)                       */}
        {/* ============================================================ */}
        {activeSeg && (
          <div id="revenue" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>04 / REVENUE ARCHITECTURE</span>
                </div>
                <MaskedHeadingReveal>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                    สัดส่วนรายได้ — โครงสร้างธุรกิจหลัก
                  </h2>
                </MaskedHeadingReveal>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
                  {stock.businessSummary}
                </p>
              </div>

              <span className="rounded-full border border-neutral-200/80 bg-white px-3 py-1 text-xs font-medium text-neutral-500">
                {financials.latestPeriod}
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              {/* Left (5 cols): Sculptural White Spotlight Pedestal */}
              <div className="relative flex flex-col justify-between overflow-hidden border border-neutral-200/80 bg-white p-7 sm:p-9 lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${hexToRgba(
                      accent,
                      0.1,
                    )} 0%, transparent 72%)`,
                  }}
                />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${stock.ticker}-${activeSeg.name}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.26, ease: MOTION_EASE }}
                    className="relative z-10 flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <SegmentVisual type={activeSeg.visualType} color={accent} />
                        <span
                          className={`tabular-nums-financial rounded-full border px-3 py-0.5 text-xs font-semibold ${
                            activeSeg.yoyGrowth.startsWith('+')
                              ? 'border-emerald-200/80 bg-emerald-50/75 text-emerald-700'
                              : 'border-amber-200/80 bg-amber-50/75 text-amber-800'
                          }`}
                        >
                          {activeSeg.yoyGrowth}
                        </span>
                      </div>

                      <div className="mt-7 flex items-baseline gap-2.5">
                        <span
                          className="font-editorial text-6xl leading-none font-semibold tracking-tight sm:text-7xl"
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
                        <span className="tabular-nums-financial text-base font-medium text-neutral-400">
                          (${activeSeg.revenueB.toFixed(1)}B)
                        </span>
                      </div>

                      <h3 className="font-display mt-4 text-xl font-bold text-neutral-950">
                        {activeSeg.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-neutral-500">
                        {activeSeg.thaiName}
                      </p>
                    </div>

                    <p className="mt-6 border-t border-neutral-200/75 pt-4 text-sm leading-relaxed text-neutral-600">
                      {activeSeg.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right (7 cols): Hairline Proportional Progress Bars */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div className="divide-y divide-neutral-200/80 border-y border-neutral-200/80 bg-white">
                  {stock.revenueMix.map((seg, idx) => {
                    const isSelected = idx === activeSegIndex;
                    const isPositiveGrowth = seg.yoyGrowth.startsWith('+');
                    const barColor = getBrandTonalColor(stock, idx);

                    return (
                      <button
                        key={seg.name}
                        type="button"
                        onMouseEnter={() => setActiveSegIndex(idx)}
                        onFocus={() => setActiveSegIndex(idx)}
                        onClick={() => setActiveSegIndex(idx)}
                        className={`group relative w-full cursor-pointer px-5 py-4 text-left transition-colors duration-200 sm:px-6 ${
                          isSelected
                            ? 'bg-[#F7F7F6]'
                            : 'bg-white hover:bg-[#FAF9F7]'
                        }`}
                      >
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-[2.5px]"
                            style={{ backgroundColor: accent }}
                          />
                        )}

                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="font-display text-sm font-bold text-neutral-950 sm:text-[15px]">
                              {seg.name}
                            </span>
                            <span className="text-xs text-neutral-400">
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

                        {/* Animated Brand Accent Progress Bar (width 0% -> real %) */}
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                          <motion.div
                            initial={{ width: '0%' }}
                            whileInView={{ width: `${Math.max(3, seg.share)}%` }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{
                              duration: 0.65,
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

                {/* Editorial Curator Note */}
                <div className="mt-5 flex items-start gap-3 border-t border-neutral-200/75 pt-4 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <span className="font-semibold text-neutral-900">
                      {stock.revenueHighlightTitle}
                    </span>
                    {' — '}
                    <span>{stock.revenueHighlightBody}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* SUB-EXHIBIT C: สถิติการเงินสำคัญ & กราฟไตรมาส (#financials)  */}
        {/* ============================================================ */}
        <div id="financials" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>05 / FINANCIAL MONOGRAPH</span>
              </div>
              <MaskedHeadingReveal>
                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                  สถิติการเงินสำคัญและแนวโน้มไตรมาส
                </h2>
              </MaskedHeadingReveal>
            </div>

            <span className="rounded-full border border-neutral-200/80 bg-white px-3 py-1 text-xs font-medium text-neutral-500">
              {financials.latestPeriod}
            </span>
          </div>

          {/* Band 1: Monumental Hairline Stat Wall (Animated Counters) */}
          <div className="mt-8 grid grid-cols-1 divide-y divide-neutral-200/80 border-y border-neutral-200/80 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {monumentalMetrics.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: MOTION_EASE,
                }}
                className="p-6 sm:p-8"
              >
                <p className="text-[11px] font-semibold tracking-[0.14em] text-neutral-400 uppercase">
                  {item.label}
                </p>
                <p
                  className="font-editorial mt-3 text-5xl leading-none font-semibold tracking-tight text-neutral-950 lg:text-[56px]"
                  style={item.highlight ? { color: accent } : undefined}
                >
                  <RollingMetricText
                    raw={item.raw}
                    resetKey={`${stock.ticker}-${item.id}`}
                    duration={0.65}
                  />
                </p>
                <p className="mt-3 text-xs text-neutral-500">
                  {item.thaiLabel} ·{' '}
                  <span className="tabular-nums-financial text-neutral-400">
                    {item.sub}
                  </span>
                </p>
              </motion.div>
            ))}
          </div>

          {/* Band 2: Clean 4-Column Quarterly Metric Strip */}
          <div className="grid grid-cols-2 divide-y divide-neutral-200/80 border-b border-neutral-200/80 bg-white lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {quarterlyKpis.map((kpi, idx) => {
              const isPositive = kpi.delta.startsWith('+');
              return (
                <motion.div
                  key={kpi.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: MOTION_EASE,
                  }}
                  className="p-5 sm:p-6"
                >
                  <p className="text-xs font-medium text-neutral-400">
                    {kpi.label}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold tracking-tight text-neutral-950">
                      <RollingMetricText
                        raw={kpi.raw}
                        resetKey={`${stock.ticker}-${kpi.id}`}
                        duration={0.55}
                      />
                    </span>
                    <span
                      className={`tabular-nums-financial rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        isPositive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {kpi.delta}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Band 3: Staggered 4-Quarter Bar Chart + Wall Street Consensus Hairline Gauges */}
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left (7 cols): Sculptural 4-Quarter Bars (Staggered Grow Animation) */}
            <div className="border border-neutral-200/80 bg-white p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-neutral-950">
                    จังหวะเติบโต 4 ไตรมาสล่าสุด
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    เปรียบเทียบรายได้รวมกับกำไรสุทธิรายไตรมาส (พันล้านดอลลาร์สหรัฐฯ)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-medium text-neutral-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span>รายได้รวม</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-neutral-400" />
                    <span>กำไรสุทธิ</span>
                  </span>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-4 gap-3 sm:gap-6">
                {financials.quarters.map((q, idx) => {
                  const revHeightPct = Math.max(
                    18,
                    Math.round((q.revenue / maxQuarterRevenue) * 100),
                  );
                  const netHeightPct = Math.max(
                    10,
                    Math.round((q.netIncome / maxQuarterRevenue) * 100),
                  );
                  const isLatest = idx === financials.quarters.length - 1;

                  return (
                    <div key={q.quarter} className="flex flex-col items-center">
                      <div className="flex h-36 w-full items-end justify-center gap-2 border-b border-neutral-200/70 pb-0.5">
                        <div className="flex h-full w-5 flex-col justify-end sm:w-6">
                          <motion.div
                            initial={{ height: '0%' }}
                            whileInView={{ height: `${revHeightPct}%` }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{
                              duration: 0.62,
                              delay: idx * 0.1,
                              ease: MOTION_EASE,
                            }}
                            title={`รายได้ ${q.quarter}: $${q.revenue.toFixed(1)}B`}
                            className="w-full rounded-t-[4px]"
                            style={{
                              backgroundColor: isLatest
                                ? accent
                                : hexToRgba(accent, 0.36),
                            }}
                          />
                        </div>
                        <div className="flex h-full w-5 flex-col justify-end sm:w-6">
                          <motion.div
                            initial={{ height: '0%' }}
                            whileInView={{ height: `${netHeightPct}%` }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{
                              duration: 0.62,
                              delay: idx * 0.1 + 0.08,
                              ease: MOTION_EASE,
                            }}
                            title={`กำไรสุทธิ ${q.quarter}: $${q.netIncome.toFixed(1)}B`}
                            className={`w-full rounded-t-[4px] ${
                              isLatest ? 'bg-neutral-500' : 'bg-neutral-300'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="mt-3 text-center">
                        <p className="tabular-nums-financial text-xs font-bold text-neutral-900">
                          ${q.revenue.toFixed(1)}B
                        </p>
                        <p className="tabular-nums-financial text-[10.5px] text-neutral-400">
                          {q.quarter}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right (5 cols): Analyst Consensus & 52-Week Hairline Gauges */}
            <div className="flex flex-col justify-between divide-y divide-neutral-200/80 border border-neutral-200/80 bg-white p-6 sm:p-8 lg:col-span-5">
              {/* Analyst Consensus */}
              <div className="pb-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-neutral-950">
                    มุมมองนักวิเคราะห์
                  </h3>
                  <span className="tabular-nums-financial text-xs text-neutral-400">
                    {analystConsensus.totalAnalysts} สถาบัน
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                  <span className="tabular-nums-financial text-emerald-700">
                    Buy {analystConsensus.buy}%
                  </span>
                  <span className="tabular-nums-financial text-neutral-500">
                    Hold {analystConsensus.hold}%
                  </span>
                  <span className="tabular-nums-financial text-rose-600">
                    Sell {analystConsensus.sell}%
                  </span>
                </div>

                <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${analystConsensus.buy}%` }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: MOTION_EASE }}
                    className="h-full bg-emerald-500"
                  />
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${analystConsensus.hold}%` }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: 0.07, ease: MOTION_EASE }}
                    className="h-full bg-amber-400"
                  />
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${analystConsensus.sell}%` }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: 0.14, ease: MOTION_EASE }}
                    className="h-full bg-rose-400"
                  />
                </div>

                <div className="mt-4 flex items-baseline justify-between text-sm">
                  <span className="text-xs text-neutral-500">ราคาเป้าหมายเฉลี่ย</span>
                  <span className="font-display font-bold text-neutral-950">
                    <RollingNumber
                      value={analystConsensus.avgTargetPrice}
                      from={analystConsensus.avgTargetPrice * 0.85}
                      decimals={2}
                      prefix="$"
                      resetKey={`${stock.ticker}-target`}
                    />{' '}
                    <span
                      className={`tabular-nums-financial text-xs ${
                        isUpsidePositive ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      ({isUpsidePositive ? '+' : ''}
                      {analystConsensus.upsidePercent.toFixed(1)}%)
                    </span>
                  </span>
                </div>
              </div>

              {/* 52-Week Price Range & Key Market Stats */}
              <div className="pt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-neutral-950">
                    ช่วงราคา 52 สัปดาห์
                  </h3>
                  <span className="tabular-nums-financial text-xs font-semibold text-neutral-600">
                    ${marketData.week52Low.toFixed(2)} – $
                    {marketData.week52High.toFixed(2)}
                  </span>
                </div>

                <div className="relative mt-5 h-1.5 w-full rounded-full bg-neutral-100">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${pricePositionPct}%` }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: MOTION_EASE }}
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <motion.span
                    initial={{ left: '0%' }}
                    whileInView={{ left: `${pricePositionPct}%` }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: MOTION_EASE }}
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: accent }}
                  />
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-neutral-100 pt-4 text-xs">
                  <div>
                    <span className="block text-[11px] text-neutral-400">
                      Volume
                    </span>
                    <span className="tabular-nums-financial font-display mt-0.5 block text-sm font-bold text-neutral-950">
                      {marketData.volume}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-neutral-400">Beta</span>
                    <span className="font-display mt-0.5 block text-sm font-bold text-neutral-950">
                      <RollingNumber
                        value={marketData.beta}
                        from={0}
                        decimals={2}
                        resetKey={`${stock.ticker}-beta`}
                      />
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-neutral-400">
                      Dividend
                    </span>
                    <span className="tabular-nums-financial font-display mt-0.5 block text-sm font-bold text-neutral-950">
                      {stock.dividendYield}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
