import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_STOCKS } from '../../data/stocks';
import type { StockProfile, StockTicker } from '../../types/stock';
import { CountUp } from '../ui/CountUp';
import { Magnet } from '../ui/Magnet';

export type StockSectionId = 'overview' | 'revenue' | 'financials' | 'news';

export const STOCK_SECTIONS: { id: StockSectionId; label: string }[] = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'revenue', label: 'สัดส่วนรายได้' },
  { id: 'financials', label: 'งบการเงิน' },
  { id: 'news', label: 'ข่าว AI' },
];

export const LOGO_3D_MAP: Record<StockTicker, string> = {
  NVDA: '/assets/logo-nvda.webp',
  AAPL: '/assets/lgo-aapl.webp',
  MSFT: '/assets/logo-msft.webp',
  GOOGL: '/assets/logo-googl.webp',
  AMZN: '/assets/logo-amzn.webp',
  META: '/assets/logo-meta.webp',
  TSLA: '/assets/logo-tsla.webp',
};

// Per-logo shadow offset & width calibrated to each WebP's actual bottom bounding edge
const HERO_SHADOW_CLASS_MAP: Record<StockTicker, string> = {
  NVDA: '-mt-5 w-36 sm:-mt-6 sm:w-44 lg:-mt-7',
  AAPL: '-mt-1 w-28 sm:-mt-1 sm:w-36',
  MSFT: '-mt-4 w-32 sm:-mt-5 sm:w-40 lg:-mt-6',
  GOOGL: '-mt-1 w-28 sm:-mt-1 sm:w-36',
  AMZN: '-mt-1 w-36 sm:-mt-1 sm:w-44',
  META: '-mt-6 w-36 sm:-mt-7 sm:w-44 lg:-mt-8',
  TSLA: '-mt-1 w-20 sm:-mt-1 sm:w-24',
};

const GOOGLE_TICKER_COLORS = [
  '#4285F4', // G
  '#EA4335', // O
  '#FBBC05', // O
  '#4285F4', // G
  '#34A853', // L
];

export function getDisplayAccent(stock: StockProfile): string {
  if (stock.ticker === 'MSFT') return '#0078D4';
  if (stock.ticker === 'AAPL') return '#1E293B';
  if (stock.ticker === 'AMZN') return '#C86400';
  return stock.brandColor;
}

interface StockHeroPanelProps {
  stock: StockProfile;
  direction: number;
  activeSection: StockSectionId;
  onSectionChange: (section: StockSectionId) => void;
  onSwitchStock: (ticker: StockTicker, dir: number) => void;
}

export function StockHeroPanel({
  stock,
  direction,
  activeSection,
  onSectionChange,
  onSwitchStock,
}: StockHeroPanelProps) {
  const touchStartX = useRef<number | null>(null);
  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];

  const isPriceUp = stock.change >= 0;
  const accent = getDisplayAccent(stock);

  // Keyboard left/right navigation across the 7 stocks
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
    <aside className="flex flex-col justify-between border-b border-slate-200/75 bg-white px-5 pt-5 pb-4 sm:px-8 lg:sticky lg:top-[69px] lg:h-[calc(100dvh-69px)] lg:border-r lg:border-b-0 lg:px-8 lg:py-6">
      <div>
        {/* Top Row: Back link + Exchange ticker */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าหลัก</span>
          </Link>
          <span className="tabular-nums-financial font-medium tracking-wider text-slate-400">
            NASDAQ: {stock.ticker}
          </span>
        </div>

        {/* 3-Slot Peek Carousel Hero Stage: Prev Ghost · Giant 3D Hero · Next Ghost */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative -mx-5 mt-3 flex h-48 items-center justify-center overflow-hidden sm:-mx-8 sm:h-56 lg:-mx-8 lg:mt-4 lg:h-64"
        >
          {/* Left Ghost Preview Logo (Previous Stock) */}
          <button
            type="button"
            aria-label={`เปลี่ยนเป็น ${prevTicker}`}
            title={`ก่อนหน้า: ${prevTicker}`}
            onClick={() => onSwitchStock(prevTicker, -1)}
            className="absolute -left-2 z-10 flex h-18 w-18 cursor-pointer items-center justify-center opacity-25 blur-[0.5px] transition-all duration-300 hover:scale-105 hover:opacity-55 hover:blur-0 focus:outline-none sm:left-0 sm:h-20 sm:w-20 lg:-left-2 lg:h-24 lg:w-24"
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
            className="absolute left-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/85 bg-white/85 text-slate-600 shadow-xs backdrop-blur-sm transition-all hover:border-slate-300 hover:bg-white hover:text-slate-950 active:scale-95 sm:left-5"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Giant Center 3D Hero Logo */}
          <div className="relative z-10 flex h-full w-full items-center justify-center px-8">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={stock.ticker}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction >= 0 ? 44 : -44,
                  scale: 0.88,
                }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  x: direction >= 0 ? -44 : 44,
                  scale: 0.88,
                }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center justify-center"
              >
                <Magnet padding={64} magnetStrength={14}>
                  <img
                    src={LOGO_3D_MAP[stock.ticker]}
                    alt={`${stock.name} 3D Logo`}
                    draggable={false}
                    className="relative z-10 h-44 w-44 object-contain drop-shadow-[0_14px_24px_rgba(15,23,42,0.12)] select-none sm:h-52 sm:w-52 lg:h-60 lg:w-60"
                  />
                </Magnet>
                <span
                  aria-hidden="true"
                  className={`relative z-0 h-3 rounded-full ${HERO_SHADOW_CLASS_MAP[stock.ticker]}`}
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.16) 0%, transparent 72%)',
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            aria-label={`ดูหุ้นถัดไป (${nextTicker})`}
            onClick={() => onSwitchStock(nextTicker, 1)}
            className="absolute right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/85 bg-white/85 text-slate-600 shadow-xs backdrop-blur-sm transition-all hover:border-slate-300 hover:bg-white hover:text-slate-950 active:scale-95 sm:right-5"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Right Ghost Preview Logo (Next Stock) */}
          <button
            type="button"
            aria-label={`เปลี่ยนเป็น ${nextTicker}`}
            title={`ถัดไป: ${nextTicker}`}
            onClick={() => onSwitchStock(nextTicker, 1)}
            className="absolute -right-2 z-10 flex h-18 w-18 cursor-pointer items-center justify-center opacity-25 blur-[0.5px] transition-all duration-300 hover:scale-105 hover:opacity-55 hover:blur-0 focus:outline-none sm:right-0 sm:h-20 sm:w-20 lg:-right-2 lg:h-24 lg:w-24"
          >
            <img
              src={LOGO_3D_MAP[nextTicker]}
              alt={nextTicker}
              draggable={false}
              className="h-full w-full object-contain select-none"
            />
          </button>
        </div>

        {/* Identity & Price Block */}
        <div className="mt-3 lg:mt-4">
          <h1
            className="font-display text-4xl leading-none font-black tracking-tight uppercase sm:text-5xl lg:text-[54px]"
            style={stock.ticker === 'GOOGL' ? undefined : { color: accent }}
          >
            {stock.ticker === 'GOOGL'
              ? stock.ticker.split('').map((char, idx) => (
                  <span
                    key={idx}
                    style={{ color: GOOGLE_TICKER_COLORS[idx] ?? '#4285F4' }}
                  >
                    {char}
                  </span>
                ))
              : stock.ticker}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500">
            {stock.name}
          </p>

          <div className="mt-3.5 flex flex-wrap items-baseline gap-2.5">
            <span className="tabular-nums-financial font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[34px]">
              <CountUp
                key={stock.ticker}
                from={stock.price * 0.88}
                to={stock.price}
                duration={0.55}
                decimals={2}
                prefix="$"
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
          <p className="mt-1 text-[11px] text-slate-400">
            ล่าสุด · ตลาดปิด ({stock.financials.latestPeriod})
          </p>
        </div>

        {/* Section Menu: Horizontal scroll tabs on mobile, clean vertical list on desktop */}
        <nav
          aria-label="หมวดข้อมูลหุ้น"
          className="mt-5 flex gap-1 overflow-x-auto border-t border-slate-200/70 pt-3 lg:mt-6 lg:flex-col lg:gap-0.5 lg:border-t-0 lg:pt-0"
        >
          {STOCK_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSectionChange(sec.id)}
                className={`relative flex shrink-0 cursor-pointer items-center px-3 py-2 text-left text-sm transition-colors lg:px-3.5 lg:py-2 ${
                  isActive
                    ? 'font-semibold text-slate-950'
                    : 'font-normal text-slate-500 hover:text-slate-800'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="stockSectionIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-3 bottom-0 left-3 h-[2px] rounded-full lg:top-1.5 lg:right-auto lg:bottom-1.5 lg:left-0 lg:h-auto lg:w-[2.5px]"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subtle 1-Line Disclaimer (Desktop) */}
      <p className="mt-6 hidden text-[10.5px] leading-relaxed text-slate-400 lg:block">
        ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน
      </p>
    </aside>
  );
}
