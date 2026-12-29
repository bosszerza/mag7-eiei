import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { STOCKS_DATA } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { LibertyHero } from './LibertyHero';

interface KineticGalleryMobileProps {
  activeStock: StockProfile | null;
  onActiveStockChange: (stock: StockProfile | null) => void;
  onSelectStock?: (stock: StockProfile) => void;
}

interface HangingItemConfig {
  ticker: StockTicker;
  logoSrc: string;
  left: string;
  wireHeight: string;
  duration: number;
  delay: number;
  side: 'left' | 'right';
}

const HANGING_ITEMS: HangingItemConfig[] = [
  // Left 4 inside main gallery exhibition wall (8%..92%)
  {
    ticker: 'NVDA',
    logoSrc: '/assets/logo-nvda.webp',
    left: '14%',
    wireHeight: '18%',
    duration: 5.4,
    delay: 0.1,
    side: 'left',
  },
  {
    ticker: 'MSFT',
    logoSrc: '/assets/logo-msft.webp',
    left: '22%',
    wireHeight: '47%',
    duration: 6.4,
    delay: 0.6,
    side: 'left',
  },
  {
    ticker: 'AAPL',
    logoSrc: '/assets/lgo-aapl.webp',
    left: '29.5%',
    wireHeight: '27%',
    duration: 5.9,
    delay: 0.3,
    side: 'left',
  },
  {
    ticker: 'GOOGL',
    logoSrc: '/assets/logo-googl.webp',
    left: '36.5%',
    wireHeight: '55%',
    duration: 6.9,
    delay: 0.9,
    side: 'left',
  },
  // Right 3 inside main gallery exhibition wall (8%..92%)
  {
    ticker: 'AMZN',
    logoSrc: '/assets/logo-amzn.webp',
    left: '64.5%',
    wireHeight: '49%',
    duration: 6.2,
    delay: 0.4,
    side: 'right',
  },
  {
    ticker: 'META',
    logoSrc: '/assets/logo-meta.webp',
    left: '74.5%',
    wireHeight: '33%',
    duration: 5.7,
    delay: 0.7,
    side: 'right',
  },
  {
    ticker: 'TSLA',
    logoSrc: '/assets/logo-tsla.webp',
    left: '84.5%',
    wireHeight: '17%',
    duration: 5.1,
    delay: 0.2,
    side: 'right',
  },
];

function HangingPendulum({
  config,
  isActive,
  isAnyActive,
  onSelect,
  onPick,
}: {
  config: HangingItemConfig;
  isActive: boolean;
  isAnyActive: boolean;
  onSelect: (stock: StockProfile | null) => void;
  onPick?: (stock: StockProfile) => void;
}) {
  const stock = STOCKS_DATA[config.ticker];
  const impulseTimeoutRef = useRef<number | null>(null);

  const impulseRaw = useMotionValue(0);
  const impulseRotate = useSpring(impulseRaw, {
    stiffness: 130,
    damping: 9,
    mass: 1.1,
  });

  useEffect(() => {
    return () => {
      if (impulseTimeoutRef.current !== null) {
        window.clearTimeout(impulseTimeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    onSelect(stock);
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const kick = e.clientX < centerX ? 3.5 : -3.5;
    impulseRaw.set(kick);
    if (impulseTimeoutRef.current !== null) {
      window.clearTimeout(impulseTimeoutRef.current);
    }
    impulseTimeoutRef.current = window.setTimeout(() => {
      impulseRaw.set(0);
    }, 110);
  };

  const handleLeave = () => {
    onSelect(null);
  };

  const dimmed = isAnyActive && !isActive;

  return (
    <div
      className="pointer-events-none absolute top-0 -translate-x-1/2"
      style={{
        left: config.left,
        height: `calc(${config.wireHeight} + 118px)`,
        zIndex: isActive ? 45 : 30,
      }}
    >
      {/* Spring Physics Impulse Wrapper (anchored at top ceiling) */}
      <motion.div
        style={{
          rotate: impulseRotate,
          transformOrigin: 'top center',
        }}
        className="h-full w-full"
      >
        {/* Continuous Idle Pendulum Sway Wrapper (anchored at top ceiling) */}
        <motion.div
          animate={{ rotate: [-1.3, 1.3, -1.3] }}
          transition={{
            duration: config.duration,
            delay: config.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            transformOrigin: 'top center',
            opacity: dimmed ? 0.65 : 1,
            transition: 'opacity 250ms ease',
          }}
          className="flex h-full flex-col items-center"
        >
          {/* 1px Gold Wire */}
          <div
            aria-hidden="true"
            className="w-[1px] flex-1"
            style={{
              background:
                'linear-gradient(180deg, rgba(180,150,90,0.32) 0%, rgba(202,168,96,0.92) 100%)',
            }}
          />

          {/* Tiny Gold Clasp Ring */}
          <div
            aria-hidden="true"
            className="-mt-0.5 h-2 w-2 shrink-0 rounded-full border border-[#C8A45D] bg-amber-100/90 shadow-2xs"
          />

          {/* Keyboard-Tabbable Bold Sculptural 3D Logo Button */}
          <button
            type="button"
            aria-label={`เลือกดูข้อมูล ${stock.name} (${stock.ticker})`}
            onClick={() => onPick?.(stock)}
            onMouseEnter={handleMouseEnter}
            onFocus={() => onSelect(stock)}
            onMouseLeave={handleLeave}
            onBlur={handleLeave}
            className="pointer-events-auto group relative -mt-0.5 flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 sm:h-28 sm:w-28 lg:h-[118px] lg:w-[118px]"
          >
            {/* Green "อัปเดตวันนี้" Dot */}
            {stock.hasUpdateToday && (
              <span
                title="อัปเดตวันนี้"
                className="pointer-events-none absolute top-1 right-1 z-30 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white shadow-xs"
              />
            )}

            <motion.img
              src={config.logoSrc}
              alt={`${stock.name} 3D Logo`}
              draggable={false}
              animate={{ scale: isActive ? 1.14 : 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="h-full w-full object-contain select-none"
              style={{
                filter: isActive
                  ? `drop-shadow(0 16px 28px ${stock.brandColor}66)`
                  : 'drop-shadow(0 12px 20px rgba(15, 23, 42, 0.16))',
                transition: 'filter 250ms ease',
              }}
            />

            {/* Minimalist Side AI Summary Plaque */}
            <div
              aria-hidden={!isActive}
              className={`pointer-events-none absolute top-1/2 z-50 w-[235px] -translate-y-1/2 rounded-2xl border border-slate-200/80 bg-white/92 px-3.5 py-2.5 text-left shadow-xl backdrop-blur-xl transition-all duration-200 ${
                config.side === 'left' ? 'left-[108%]' : 'right-[108%]'
              } ${
                isActive
                  ? 'translate-x-0 scale-100 opacity-100'
                  : config.side === 'left'
                    ? '-translate-x-2 scale-95 opacity-0'
                    : 'translate-x-2 scale-95 opacity-0'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-display text-xs font-bold text-slate-900">
                  {stock.name}
                </span>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 font-display text-[10px] font-bold"
                  style={{
                    backgroundColor: stock.brandColorSoft,
                    color:
                      stock.brandColor === '#555555'
                        ? '#334155'
                        : stock.brandColor,
                  }}
                >
                  {stock.ticker}
                </span>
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
        </motion.div>
      </motion.div>
    </div>
  );
}

export function KineticGalleryMobile({
  activeStock,
  onActiveStockChange,
  onSelectStock,
}: KineticGalleryMobileProps) {
  const isAnyActive = Boolean(activeStock);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5F4F0]">
      {/* Contemporary Art Gallery Room Architecture (z-0, pointer-events-none) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {/* Main Back Exhibition Wall (8%..92%, top 0..bottom 14%) */}
        <div
          className="absolute top-0 right-[8%] bottom-[14%] left-[8%]"
          style={{
            background:
              'linear-gradient(180deg, #F5F4F0 0%, #FAF9F6 58%, #F1EFEA 100%)',
            boxShadow:
              'inset 16px 0 28px -18px rgba(15, 23, 42, 0.14), inset -16px 0 28px -18px rgba(15, 23, 42, 0.14)',
          }}
        />

        {/* Left Architectural Alcove / Side Wall (0..8%) */}
        <div
          className="absolute top-0 bottom-[14%] left-0 w-[8%]"
          style={{
            background:
              'linear-gradient(90deg, #E3E1DC 0%, #EFECE7 75%, #D7D4CE 100%)',
            boxShadow: 'inset -6px 0 14px -8px rgba(15, 23, 42, 0.18)',
          }}
        >
          {/* Recessed doorway side trim */}
          <div className="absolute top-[19%] bottom-0 left-0 w-[46%] border-t border-r border-[#CBC7BF]/80 bg-gradient-to-b from-[#DCD9D2] to-[#E9E6DF]" />
        </div>

        {/* Right Architectural Alcove / Side Wall (92%..100%) */}
        <div
          className="absolute top-0 right-0 bottom-[14%] w-[8%]"
          style={{
            background:
              'linear-gradient(270deg, #E3E1DC 0%, #EFECE7 75%, #D7D4CE 100%)',
            boxShadow: 'inset 6px 0 14px -8px rgba(15, 23, 42, 0.18)',
          }}
        >
          {/* Recessed doorway side trim */}
          <div className="absolute top-[19%] right-0 bottom-0 w-[46%] border-t border-l border-[#CBC7BF]/80 bg-gradient-to-b from-[#DCD9D2] to-[#E9E6DF]" />
        </div>

        {/* Recessed Skylight Ceiling Cornice (Soffit Left & Right + Bright Center Skylight) */}
        <div
          className="absolute top-0 left-0 h-[5.5%] w-[18%] border-b border-[#D8D5CE]/80"
          style={{
            background: 'linear-gradient(180deg, #E2E0DA 0%, #ECEAE4 100%)',
          }}
        />
        <div
          className="absolute top-0 right-0 h-[5.5%] w-[18%] border-b border-[#D8D5CE]/80"
          style={{
            background: 'linear-gradient(180deg, #E2E0DA 0%, #ECEAE4 100%)',
          }}
        />
        <div
          className="absolute top-0 left-[18%] h-[4%] w-[64%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,249,246,0.35) 100%)',
          }}
        />

        {/* Diagonal Skylight Window Sunbeams + Subtle Window-Mullion Shadow Bands */}
        <div
          className="absolute top-0 right-[8%] bottom-[14%] left-[8%]"
          style={{
            background:
              'linear-gradient(128deg, transparent 16%, rgba(255, 251, 238, 0.78) 28%, rgba(255, 255, 255, 0.88) 36%, rgba(226, 222, 214, 0.16) 41%, rgba(255, 251, 238, 0.65) 47%, rgba(255, 255, 255, 0.75) 55%, transparent 69%)',
          }}
        />

        {/* Crisp Light-Gray Horizontal Baseboard Molding Strip at bottom: 14% */}
        <div
          className="absolute inset-x-0 bottom-[14%] h-2.5 border-t border-b border-[#D4D0C8]"
          style={{
            background: 'linear-gradient(180deg, #F3F1EC 0%, #E1DDD5 100%)',
          }}
        />

        {/* Warm Beige-Ivory Polished Limestone Tile Floor (bottom: 0..14%) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[14%]"
          style={{
            background:
              'linear-gradient(180deg, #E8E4DC 0%, #F2EFE9 45%, #E5E0D7 100%)',
          }}
        >
          {/* Delicate Perspective Floor Tile Grout Lines (Inline SVG) */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="h-full w-full opacity-55"
          >
            <line x1="0" y1="42" x2="1440" y2="42" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="0" y1="98" x2="1440" y2="98" stroke="#C8C2B7" strokeWidth="1.2" />
            <line x1="115" y1="0" x2="20" y2="160" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="340" y1="0" x2="230" y2="160" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="560" y1="0" x2="500" y2="160" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="880" y1="0" x2="940" y2="160" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="1100" y1="0" x2="1210" y2="160" stroke="#CFCAC0" strokeWidth="1" />
            <line x1="1325" y1="0" x2="1420" y2="160" stroke="#CFCAC0" strokeWidth="1" />
          </svg>

          {/* Soft Floor Shadow Beneath Statue */}
          <div
            className="absolute top-[18%] left-1/2 h-5 w-[260px] -translate-x-1/2 rounded-full blur-md"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.22) 0%, transparent 72%)',
            }}
          />
        </div>
      </div>

      {/* Centerpiece Sculpture (un-isolated for mix-blend-multiply) */}
      <LibertyHero
        activeStock={activeStock}
        occludeBackgroundColor="#FAF9F6"
        paddingTopClass="pt-4"
        onSelectTicker={(ticker) => {
          const target = STOCKS_DATA[ticker];
          if (target) onSelectStock?.(target);
        }}
      />

      {/* 7 Hanging 3D Logos on 1px Gold Wires (z-30) */}
      <div className="pointer-events-none absolute inset-0 z-30">
        {HANGING_ITEMS.map((item) => (
          <HangingPendulum
            key={item.ticker}
            config={item}
            isActive={activeStock?.ticker === item.ticker}
            isAnyActive={isAnyActive}
            onSelect={onActiveStockChange}
            onPick={onSelectStock}
          />
        ))}
      </div>

      {/* Subtle Bottom-Left Hint Pill */}
      <div className="pointer-events-none absolute bottom-4 left-5 z-30 hidden rounded-full border border-slate-200/70 bg-white/80 px-3.5 py-1.5 text-[11px] text-slate-500 backdrop-blur-md md:block">
        ชี้โลโก้เพื่อดูพรีวิวข่าว AI • คลิกคบเพลิงเพื่อดูภาพรวมวันนี้
      </div>
    </div>
  );
}
