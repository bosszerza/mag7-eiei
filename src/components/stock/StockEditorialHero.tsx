import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Globe2,
  MapPin,
} from 'lucide-react';
import { ALL_STOCKS } from '../../data/stocks';
import type { StockProfile, StockTicker } from '../../types/stock';
import { Magnet } from '../ui/Magnet';
import { RollingNumber } from './RollingNumber';
import {
  getDarkSurfaceAccent,
  GOOGLE_TICKER_COLORS,
  hexToRgba,
  LOGO_3D_MAP,
  MOTION_EASE,
} from './stockTheme';

const heroContentVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -22 : 22,
  }),
};

const MAX_SP500_REFERENCE = 8.5;

interface StockEditorialHeroProps {
  stock: StockProfile;
  direction: number;
  onSwitchStock: (ticker: StockTicker, dir: number) => void;
  onScrollToNews: () => void;
}

export function StockEditorialHero({
  stock,
  direction,
  onSwitchStock,
  onScrollToNews,
}: StockEditorialHeroProps) {
  const heroStageRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });

  // Subtle architectural parallax zoom & lift as reader scrolls into the monograph
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.0]);
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const foregroundY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];

  const isPriceUp = stock.change >= 0;
  const darkAccent = getDarkSurfaceAccent(stock);
  const sp500Weight = stock.marketImpact?.sp500Weight ?? 3.5;
  const nasdaq100Weight = stock.marketImpact?.nasdaq100Weight ?? 5.0;
  const weightBarPct = Math.min(
    94,
    Math.max(16, (sp500Weight / MAX_SP500_REFERENCE) * 100),
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta > 0) {
      onSwitchStock(prevTicker, -1);
    } else {
      onSwitchStock(nextTicker, 1);
    }
  };

  return (
    <section
      ref={heroStageRef}
      aria-label={`ปกบทความ ${stock.name}`}
      className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 sm:pt-5 lg:px-8 lg:pt-6"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex min-h-[540px] flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-950 text-white sm:min-h-[600px] sm:rounded-[30px] lg:min-h-[calc(100dvh-118px)] lg:max-h-[780px]"
      >
        {/* Full-Bleed Architectural HQ Photo with Scroll Parallax & Smooth Crossfade */}
        <motion.div
          style={{ scale: photoScale, y: photoY }}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img
              key={stock.hqImage}
              src={stock.hqImage}
              alt={`${stock.hqName} — ${stock.hqLocation}`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: MOTION_EASE }}
              decoding="sync"
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </motion.div>

        {/* Cinematic Multi-Layer Editorial Scrim (preserves sky/building clarity while guaranteeing crisp contrast) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 12, 16, 0.58) 0%, rgba(10, 12, 16, 0.24) 38%, rgba(10, 12, 16, 0.68) 76%, rgba(10, 12, 16, 0.90) 100%)',
          }}
        />

        {/* Subtle Brand Atmospheric Corner Tint */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            background: `radial-gradient(ellipse 55% 48% at 18% 58%, ${hexToRgba(
              darkAccent,
              0.2,
            )} 0%, transparent 72%)`,
          }}
          transition={{ duration: 0.6, ease: MOTION_EASE }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Monumental Subtle Watermark Ticker */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden text-center select-none"
        >
          <span className="font-display text-[22vw] leading-none font-black tracking-tight text-white/[0.06] uppercase lg:text-[230px]">
            {stock.ticker}
          </span>
        </div>

        {/* Top Row: Back Link + Architectural HQ Location + Index */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7 lg:px-10 lg:pt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-neutral-950/35 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition-colors hover:border-white/40 hover:bg-neutral-950/55 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าหลัก</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-neutral-950/35 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur-md">
              <MapPin className="h-3 w-3 text-white/70" />
              <span className="max-w-[190px] truncate sm:max-w-none">
                {stock.hqName} · {stock.hqLocation}
              </span>
            </span>

            <span className="tabular-nums-financial hidden rounded-full border border-white/15 bg-neutral-950/35 px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-white/75 backdrop-blur-md sm:inline-flex">
              NASDAQ: {stock.ticker} · {currentIndex + 1}/7
            </span>
          </div>
        </div>

        {/* Centerpiece Stage: Sculpted 3D Logo + Monumental Identity + Side Carousel Arrows */}
        <motion.div
          style={{ y: foregroundY }}
          className="relative z-20 flex flex-1 items-center justify-between px-4 py-8 sm:px-8 lg:px-10"
        >
          {/* Left Stock Switch Arrow */}
          <button
            type="button"
            aria-label={`ดูหุ้นก่อนหน้า (${prevTicker})`}
            title={`ก่อนหน้า: ${prevTicker}`}
            onClick={() => onSwitchStock(prevTicker, -1)}
            className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-neutral-950/35 text-white/85 backdrop-blur-md transition-all hover:scale-105 hover:border-white/45 hover:bg-white hover:text-neutral-950 active:scale-95 sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Center Editorial Monograph Identity */}
          <div className="mx-auto flex w-full max-w-[960px] flex-col items-center text-center lg:flex-row lg:items-center lg:justify-center lg:gap-12 lg:text-left">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={stock.ticker}
                custom={direction}
                variants={heroContentVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
                className="flex flex-col items-center gap-5 lg:flex-row lg:items-center lg:gap-11"
              >
                {/* Floating Sculpted 3D Logo */}
                <div className="relative flex shrink-0 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute h-40 w-40 rounded-full blur-2xl sm:h-48 sm:w-48"
                    style={{
                      backgroundColor: hexToRgba(darkAccent, 0.24),
                    }}
                  />
                  <Magnet padding={64} magnetStrength={14}>
                    <img
                      src={LOGO_3D_MAP[stock.ticker]}
                      alt={`${stock.name} 3D Logo`}
                      draggable={false}
                      decoding="sync"
                      className="relative z-10 h-32 w-32 object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.55)] select-none sm:h-40 sm:w-40 lg:h-48 lg:w-48"
                    />
                  </Magnet>
                </div>

                {/* Display Monograph Typography */}
                <div className="max-w-[540px]">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md"
                    style={{ color: darkAccent }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: darkAccent }}
                    />
                    <span>{stock.sector}</span>
                  </span>

                  <h1
                    aria-label={stock.ticker}
                    className="font-display mt-3.5 text-5xl leading-[0.95] font-black tracking-tight text-white uppercase sm:text-6xl lg:text-[78px]"
                  >
                    {stock.ticker === 'GOOGL'
                      ? stock.ticker.split('').map((char, idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            style={{
                              color: GOOGLE_TICKER_COLORS[idx] ?? '#FFFFFF',
                            }}
                          >
                            {char}
                          </span>
                        ))
                      : stock.ticker}
                  </h1>

                  <p className="mt-2 text-base font-medium text-white/90 sm:text-lg">
                    {stock.name}
                  </p>

                  <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                    {stock.thaiSubtitle}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Stock Switch Arrow */}
          <button
            type="button"
            aria-label={`ดูหุ้นถัดไป (${nextTicker})`}
            title={`ถัดไป: ${nextTicker}`}
            onClick={() => onSwitchStock(nextTicker, 1)}
            className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-neutral-950/35 text-white/85 backdrop-blur-md transition-all hover:scale-105 hover:border-white/45 hover:bg-white hover:text-neutral-950 active:scale-95 sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </motion.div>

        {/* Bottom Glassmorphic Editorial Masthead Bar */}
        <div className="relative z-20 border-t border-white/15 bg-neutral-950/55 px-5 py-4 backdrop-blur-xl sm:px-8 sm:py-5 lg:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Live Price + US Market Cap Weight */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {/* Price Block */}
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  <RollingNumber
                    value={stock.price}
                    decimals={2}
                    prefix="$"
                    duration={0.45}
                    triggerOnView={false}
                    resetKey={stock.ticker}
                  />
                </span>
                <span
                  className={`tabular-nums-financial inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isPriceUp
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                      : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30'
                  }`}
                >
                  {isPriceUp ? '+' : ''}
                  {stock.changePercent.toFixed(2)}% ({isPriceUp ? '+' : ''}$
                  {stock.change.toFixed(2)})
                </span>
              </div>

              {/* Hairline Vertical Divider */}
              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-white/15 sm:block"
              />

              {/* S&P 500 & Nasdaq-100 Index Influence Strip */}
              <div className="min-w-[215px]">
                <div className="flex items-center gap-2 text-[11.5px] text-white/80">
                  <Globe2 className="h-3.5 w-3.5 text-white/55" />
                  <span className="tabular-nums-financial font-semibold text-white">
                    {stock.marketCap}
                  </span>
                  <span className="text-white/35">•</span>
                  <span className="tabular-nums-financial">
                    ~{sp500Weight.toFixed(1)}% S&amp;P 500
                  </span>
                  <span className="text-white/35">·</span>
                  <span
                    className="tabular-nums-financial font-semibold"
                    style={{ color: darkAccent }}
                  >
                    ~{nasdaq100Weight.toFixed(1)}% NDX
                  </span>
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    initial={false}
                    animate={{
                      width: `${weightBarPct}%`,
                      backgroundColor: darkAccent,
                    }}
                    transition={{ duration: 0.5, ease: MOTION_EASE }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            </div>

            {/* Right: 7-Stock Visual Strip + Scroll Down Cue */}
            <div className="flex items-center justify-between gap-4 lg:justify-end">
              {/* Mobile prev/next + desktop 7-stock pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {ALL_STOCKS.map((item, idx) => {
                  const isCurrent = item.ticker === stock.ticker;
                  return (
                    <button
                      key={item.ticker}
                      type="button"
                      onClick={() =>
                        onSwitchStock(
                          item.ticker,
                          idx >= currentIndex ? 1 : -1,
                        )
                      }
                      aria-label={`ดูหุ้น ${item.ticker}`}
                      className={`group flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        isCurrent
                          ? 'bg-white text-neutral-950'
                          : 'bg-white/8 text-white/75 hover:bg-white/18 hover:text-white'
                      }`}
                    >
                      <img
                        src={LOGO_3D_MAP[item.ticker]}
                        alt=""
                        aria-hidden="true"
                        className="h-4 w-4 object-contain"
                      />
                      <span className="hidden sm:inline">{item.ticker}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onScrollToNews}
                className="hidden shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-medium text-white/80 transition-colors hover:border-white/45 hover:text-white xl:inline-flex"
              >
                <span>เริ่มอ่าน</span>
                <ArrowDown className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
