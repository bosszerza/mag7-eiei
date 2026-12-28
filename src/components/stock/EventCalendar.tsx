import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Calendar, Sparkles } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { parseThaiShortDate } from '../../utils/thaiDate';
import { RollingNumber } from './RollingNumber';
import {
  getDarkSurfaceAccent,
  hexToRgba,
  MOTION_EASE,
} from './stockTheme';

interface EventCalendarProps {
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
 * Chapter 2 — Obsidian Darkroom Keynote & Catalysts Interlude (`#events`)
 * Provides dramatic editorial visual rhythm (dark cinema stage over keynote-banner.jpg)
 * with oversized RollingNumber countdown and animated `layoutId="eventTabPill"` selector.
 */
export function EventCalendar({ stock }: EventCalendarProps) {
  const sortedEvents = useMemo(() => {
    return [...stock.events].sort(
      (a, b) =>
        parseThaiShortDate(a.date).getTime() -
        parseThaiShortDate(b.date).getTime(),
    );
  }, [stock.events]);

  const [selectedId, setSelectedId] = useState<string>(
    sortedEvents[0]?.id ?? '',
  );

  useEffect(() => {
    setSelectedId(sortedEvents[0]?.id ?? '');
  }, [stock.ticker, sortedEvents]);

  const activeEvent =
    sortedEvents.find((ev) => ev.id === selectedId) ?? sortedEvents[0];

  if (!activeEvent) return null;

  const darkAccent = getDarkSurfaceAccent(stock);
  const daysLeft = getDaysUntil(activeEvent.date);

  return (
    <motion.section
      id="events"
      aria-label="อีเวนต์สำคัญ"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: MOTION_EASE }}
      className="scroll-mt-24"
    >
      <div className="relative overflow-hidden rounded-[26px] bg-[#0B0E14] px-6 py-10 text-white sm:rounded-[30px] sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        {/* Atmospheric Keynote Stage Background */}
        <img
          src="/images/editorial/keynote-banner.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28 mix-blend-luminosity"
        />

        {/* Deep Obsidian Editorial Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(11, 14, 20, 0.92) 0%, rgba(11, 14, 20, 0.72) 55%, rgba(11, 14, 20, 0.94) 100%)',
          }}
        />

        {/* Subtle Brand Stage Spotlight */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            background: `radial-gradient(ellipse 48% 54% at 16% 24%, ${hexToRgba(
              darkAccent,
              0.2,
            )} 0%, transparent 72%)`,
          }}
          transition={{ duration: 0.55, ease: MOTION_EASE }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Editorial Content Grid */}
        <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Column (5 cols): Monumental Countdown Sculpture */}
          <div className="lg:col-span-5 lg:border-r lg:border-white/10 lg:pr-10">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: darkAccent }}
              />
              <span>02 / KEY CATALYSTS &amp; KEYNOTE</span>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              {daysLeft !== null && daysLeft > 0 ? (
                <>
                  <span
                    className="font-display text-7xl leading-none font-black tracking-tight sm:text-8xl lg:text-[104px]"
                    style={{ color: darkAccent }}
                  >
                    <RollingNumber
                      value={daysLeft}
                      from={Math.max(0, daysLeft - 18)}
                      duration={0.5}
                      resetKey={`${stock.ticker}-${activeEvent.id}`}
                    />
                  </span>
                  <div className="flex flex-col">
                    <span className="font-display text-xl font-bold text-white sm:text-2xl">
                      วัน
                    </span>
                    <span className="text-xs text-white/55">
                      นับถอยหลังสู่กำหนดการ
                    </span>
                  </div>
                </>
              ) : (
                <span
                  className="font-display text-4xl font-black sm:text-5xl"
                  style={{ color: darkAccent }}
                >
                  {daysLeft === 0 ? 'วันนี้' : 'เร็วๆ นี้'}
                </span>
              )}
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/6 px-3.5 py-1.5 text-xs text-white/80 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5 text-white/55" />
              <span className="tabular-nums-financial font-medium">
                กำหนดการ: {activeEvent.date}
              </span>
            </div>
          </div>

          {/* Right Column (7 cols): Date Tabs + Sliding Event Narrative */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-white/50">
                เลือกดูหมุดหมายสำคัญของ {stock.shortName}
              </p>

              {/* Animated Pill Tabs (`layoutId="eventTabPill"`) */}
              <LayoutGroup id={`events-${stock.ticker}`}>
                <div
                  role="tablist"
                  aria-label="เลือกวันอีเวนต์"
                  className="flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-white/6 p-1 backdrop-blur-md"
                >
                  {sortedEvents.map((ev) => {
                    const isSelected = ev.id === activeEvent.id;
                    return (
                      <button
                        key={ev.id}
                        role="tab"
                        aria-selected={isSelected}
                        type="button"
                        onClick={() => setSelectedId(ev.id)}
                        className={`tabular-nums-financial relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'text-neutral-950'
                            : 'text-white/70 hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="eventTabPill"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full bg-white"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {ev.isCritical && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSelected ? 'bg-rose-500' : 'bg-rose-400'
                              }`}
                            />
                          )}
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

            {/* Event Story Body with Smooth Slide Transition */}
            <div className="mt-7 min-h-[144px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${stock.ticker}-${activeEvent.id}`}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.26, ease: MOTION_EASE }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/18 bg-white/8 px-3 py-0.5 text-[11px] font-semibold text-white/85">
                      {activeEvent.category}
                    </span>

                    {activeEvent.isCritical && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-0.5 text-[11px] font-semibold text-rose-300 ring-1 ring-rose-400/35">
                        <Sparkles className="h-3 w-3" />
                        <span>เหตุการณ์สำคัญที่ตลาดจับตา</span>
                      </span>
                    )}
                  </div>

                  <h2 className="font-display mt-4 text-2xl leading-snug font-bold tracking-tight text-white sm:text-3xl">
                    {activeEvent.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-[15.5px]">
                    {activeEvent.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
