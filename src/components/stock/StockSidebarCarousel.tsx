import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_STOCKS } from '../../data/stocks';
import type { StockProfile, StockTicker } from '../../types/stock';
import { Magnet } from '../ui/Magnet';
import { MarketWeightBadge } from './MarketWeightBadge';
import { RollingNumber } from './RollingNumber';
import {
  getDisplayAccent,
  GOOGLE_TICKER_COLORS,
  HERO_SHADOW_CLASS_MAP,
  hexToRgba,
  LOGO_3D_MAP,
  MOTION_EASE,
  preloadStockLogos,
  STOCK_SECTIONS,
  type StockSectionId,
} from './stockTheme';

const syncedSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 18 : -18,
    scale: 0.96,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -18 : 18,
    scale: 0.96,
  }),
};

const identitySlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 14 : -14,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -14 : 14,
  }),
};

interface StockSidebarCarouselProps {
  stock: StockProfile;
  direction: number;
  activeSection: StockSectionId;
  scrollProgress: MotionValue<number>;
  onSelectSection: (section: StockSectionId) => void;
  onSwitchStock: (ticker: StockTicker, dir: number) => void;
}

export function StockSidebarCarousel({
  stock,
  direction,
  activeSection,
  scrollProgress,
  onSelectSection,
  onSwitchStock,
}: StockSidebarCarouselProps) {
  const touchStartX = useRef<number | null>(null);
  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];

  const isPriceUp = stock.change >= 0;
  const accent = getDisplayAccent(stock);

  // Scroll-linked subtle 3D tilt & vertical float synced to right column scroll
  const smoothScroll = useSpring(scrollProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });
  const logoRotateY = useTransform(smoothScroll, [0, 0.5, 1], [-6, 0, 6]);
  const logoFloatY = useTransform(smoothScroll, [0, 0.5, 1], [-8, 0, 8]);

  // Preload all 7 3D WebP logos immediately so switching has zero decode flicker
  useEffect(() => {
    preloadStockLogos();
  }, []);

  // Keyboard ArrowLeft / ArrowRight switching
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        onSwitchStock(prevTicker, -1);
      } else if (e.key === 'ArrowRight') {
        onSwitchStock(nextTicker, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextTicker, onSwitchStock, prevTicker]);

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
    <aside className="flex w-full flex-col justify-between border-b border-neutral-200/70 bg-white px-5 pt-5 pb-4 sm:px-8 lg:sticky lg:top-[69px] lg:h-[calc(100dvh-69px)] lg:w-[38%] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-8 lg:py-6 xl:px-10">
      <div>
        {/* Top Row: Back link + Exchange & index counter */}
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าหลัก</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="tabular-nums-financial text-[11px] font-medium tracking-wider text-neutral-400">
              NASDAQ: {stock.ticker}
            </span>
            <span className="tabular-nums-financial rounded-full border border-neutral-200/70 bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-semibold text-neutral-500">
              {currentIndex + 1}/7
            </span>
          </div>
        </div>

        {/* 3D Logo Carousel with Scroll-Linked Motion & Soft Brand Radial Glow */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative -mx-5 mt-3 flex h-44 items-center justify-center overflow-hidden sm:-mx-8 sm:h-48 lg:-mx-8 lg:mt-3 lg:h-52 xl:-mx-10 xl:h-56"
        >
          {/* Ultra-subtle Brand Radial Ambient Glow (feathers smoothly before container edge) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              background: `radial-gradient(ellipse 44% 44% at 50% 50%, ${hexToRgba(accent, 0.11)} 0%, ${hexToRgba(accent, 0.03)} 42%, transparent 68%)`,
            }}
            transition={{ duration: 0.45, ease: MOTION_EASE }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Left Ghost Preview Logo */}
          <button
            type="button"
            aria-label={`เปลี่ยนเป็น ${prevTicker}`}
            title={`ก่อนหน้า: ${prevTicker}`}
            onClick={() => onSwitchStock(prevTicker, -1)}
            className="absolute -left-2 z-10 flex h-16 w-16 cursor-pointer items-center justify-center opacity-22 blur-[0.5px] transition-all duration-300 hover:scale-105 hover:opacity-55 hover:blur-0 focus:outline-none sm:left-0 sm:h-20 sm:w-20 lg:-left-2 lg:h-22 lg:w-22"
          >
            <img
              src={LOGO_3D_MAP[prevTicker]}
              alt={prevTicker}
              draggable={false}
              className="h-full w-full object-contain select-none"
            />
          </button>

          {/* Left Arrow Button */}
          <button
            type="button"
            aria-label={`ดูหุ้นก่อนหน้า (${prevTicker})`}
            onClick={() => onSwitchStock(prevTicker, -1)}
            className="absolute left-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-600 backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white hover:text-neutral-950 active:scale-95 sm:left-5"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Synchronized Center 3D Logo Stage (mode="popLayout" -> zero desync, zero blank gap) */}
          <div
            className="relative z-10 flex h-full w-full items-center justify-center px-10"
            style={{ perspective: 900 }}
          >
            <motion.div
              style={{
                rotateY: logoRotateY,
                y: logoFloatY,
                transformStyle: 'preserve-3d',
              }}
              className="relative flex h-full w-full items-center justify-center will-change-transform"
            >
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.div
                  key={stock.ticker}
                  custom={direction}
                  variants={syncedSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: MOTION_EASE }}
                  className="flex flex-col items-center justify-center will-change-transform"
                >
                  <Magnet padding={56} magnetStrength={16}>
                    <img
                      src={LOGO_3D_MAP[stock.ticker]}
                      alt={`${stock.name} 3D Logo`}
                      draggable={false}
                      decoding="sync"
                      className="relative z-10 h-38 w-38 object-contain drop-shadow-[0_14px_22px_rgba(15,23,42,0.10)] select-none sm:h-44 sm:w-44 lg:h-46 lg:w-46 xl:h-52 xl:w-52"
                    />
                  </Magnet>
                  <span
                    aria-hidden="true"
                    className={`relative z-0 h-2.5 rounded-full ${HERO_SHADOW_CLASS_MAP[stock.ticker]}`}
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.14) 0%, transparent 72%)',
                    }}
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            aria-label={`ดูหุ้นถัดไป (${nextTicker})`}
            onClick={() => onSwitchStock(nextTicker, 1)}
            className="absolute right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-600 backdrop-blur-sm transition-all hover:border-neutral-300 hover:bg-white hover:text-neutral-950 active:scale-95 sm:right-5"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Right Ghost Preview Logo */}
          <button
            type="button"
            aria-label={`เปลี่ยนเป็น ${nextTicker}`}
            title={`ถัดไป: ${nextTicker}`}
            onClick={() => onSwitchStock(nextTicker, 1)}
            className="absolute -right-2 z-10 flex h-16 w-16 cursor-pointer items-center justify-center opacity-22 blur-[0.5px] transition-all duration-300 hover:scale-105 hover:opacity-55 hover:blur-0 focus:outline-none sm:right-0 sm:h-20 sm:w-20 lg:-right-2 lg:h-22 lg:w-22"
          >
            <img
              src={LOGO_3D_MAP[nextTicker]}
              alt={nextTicker}
              draggable={false}
              className="h-full w-full object-contain select-none"
            />
          </button>
        </div>

        {/* Synced Ticker Name, Company & Live Price */}
        <div className="mt-2 lg:mt-3">
          <div className="relative min-h-[62px] overflow-hidden sm:min-h-[70px]">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={stock.ticker}
                custom={direction}
                variants={identitySlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: MOTION_EASE }}
              >
                <h1
                  aria-label={stock.ticker}
                  className="font-display text-4xl leading-none font-black tracking-tight uppercase sm:text-[44px] xl:text-[50px]"
                  style={stock.ticker === 'GOOGL' ? undefined : { color: accent }}
                >
                  {stock.ticker === 'GOOGL'
                    ? stock.ticker.split('').map((char, idx) => (
                        <span
                          key={idx}
                          aria-hidden="true"
                          style={{ color: GOOGLE_TICKER_COLORS[idx] ?? '#4285F4' }}
                        >
                          {char}
                        </span>
                      ))
                    : stock.ticker}
                </h1>
                <p className="mt-1 truncate text-[13px] font-medium text-neutral-500">
                  {stock.name}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
            <span className="font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-[32px]">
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
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isPriceUp ? '+' : ''}
              {stock.changePercent.toFixed(2)}% ({isPriceUp ? '+' : ''}$
              {stock.change.toFixed(2)})
            </span>
          </div>

          {/* Market Cap & S&P 500 / Nasdaq-100 Index Impact Bar */}
          <MarketWeightBadge stock={stock} />
        </div>

        {/* Interactive Scroll-Spy Navigation (4 Editorial Sections) */}
        <nav
          aria-label="สารบัญข้อมูลหุ้น"
          className="mt-5 flex gap-1 overflow-x-auto border-t border-neutral-200/70 pt-3 [scrollbar-width:none] lg:mt-5 lg:flex-col lg:gap-0.5 lg:border-t-0 lg:pt-0 [&::-webkit-scrollbar]:hidden"
        >
          {STOCK_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`group relative flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors lg:px-3.5 lg:py-2 ${
                  isActive
                    ? 'font-semibold text-neutral-950'
                    : 'font-normal text-neutral-500 hover:bg-[#FAFAFA] hover:text-neutral-900'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSectionIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full lg:top-1.5 lg:right-auto lg:bottom-1.5 lg:left-0 lg:h-auto lg:w-[2.5px]"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span
                  className="tabular-nums-financial text-[11px] font-bold tracking-wider transition-colors"
                  style={isActive ? { color: accent } : undefined}
                >
                  {sec.number}
                </span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subtle 1-Line Disclaimer (Desktop) */}
      <p className="mt-4 hidden text-[10.5px] leading-relaxed text-neutral-400 lg:block">
        ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน · อัปเดต {stock.financials.latestPeriod}
      </p>
    </aside>
  );
}
