import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ALL_STOCKS } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { LibertyHero } from './LibertyHero';

interface EditorialMagazineProps {
  activeStock: StockProfile | null;
  onActiveStockChange: (stock: StockProfile | null) => void;
}

const EDITORIAL_WORD_MAP: Record<
  StockTicker,
  { word: string; fontSize: string; scaleY: number }
> = {
  NVDA: { word: 'NVIDIA', fontSize: 'clamp(140px, 24.5vw, 420px)', scaleY: 1.32 },
  AAPL: { word: 'APPLE', fontSize: 'clamp(140px, 26vw, 440px)', scaleY: 1.32 },
  MSFT: { word: 'MICROSOFT', fontSize: 'clamp(100px, 16.5vw, 285px)', scaleY: 1.36 },
  GOOGL: { word: 'GOOGLE', fontSize: 'clamp(130px, 23vw, 400px)', scaleY: 1.32 },
  AMZN: { word: 'AMAZON', fontSize: 'clamp(130px, 22.5vw, 390px)', scaleY: 1.32 },
  META: { word: 'META', fontSize: 'clamp(150px, 28vw, 460px)', scaleY: 1.30 },
  TSLA: { word: 'TESLA', fontSize: 'clamp(140px, 25.5vw, 425px)', scaleY: 1.32 },
};

const DOCK_LOGO_MAP: Record<StockTicker, string> = {
  NVDA: '/assets/logo-nvda.webp',
  AAPL: '/assets/lgo-aapl.webp',
  MSFT: '/assets/logo-msft.webp',
  GOOGL: '/assets/logo-googl.webp',
  AMZN: '/assets/logo-amzn.webp',
  META: '/assets/logo-meta.webp',
  TSLA: '/assets/logo-tsla.webp',
};

function DockLogoItem({
  stock,
  isActive,
  onSelect,
}: {
  stock: StockProfile;
  isActive: boolean;
  onSelect: (stock: StockProfile | null) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const logoSrc = DOCK_LOGO_MAP[stock.ticker];

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 24,
      ry: nx * 24,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    onSelect(null);
  };

  return (
    <Link
      to={`/stock/${stock.ticker}`}
      aria-label={`${stock.name} (${stock.ticker})`}
      onMouseEnter={() => onSelect(stock)}
      onFocus={() => onSelect(stock)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      onBlur={handleLeave}
      className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-2xl"
      style={{ perspective: '800px' }}
    >
      {/* Ambient Brand Glow Halo on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle, ${stock.brandColor}58 0%, transparent 70%)`,
          opacity: isActive ? 1 : 0,
        }}
      />

      {/* Green "อัปเดตวันนี้" Dot */}
      {stock.hasUpdateToday && (
        <span
          title="อัปเดตวันนี้"
          className="pointer-events-none absolute -top-1 right-0 z-30 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[#FAF9F6] shadow-xs"
        />
      )}

      {/* Sculpted 3D WebP Logo with Lift, Scale & 3D Tilt */}
      <motion.div
        animate={{
          y: isActive ? -14 : 0,
          scale: isActive ? 1.24 : 1,
          rotateX: isActive ? tilt.rx : 0,
          rotateY: isActive ? tilt.ry : 0,
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="relative z-20 h-14 w-14 sm:h-18 sm:w-18 lg:h-[82px] lg:w-[82px]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <img
          src={logoSrc}
          alt={`${stock.name} 3D Logo`}
          draggable={false}
          className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.14)] select-none"
        />
      </motion.div>

      {/* Elliptical Contact Shadow */}
      <motion.span
        aria-hidden="true"
        animate={{
          scaleX: isActive ? 0.72 : 1,
          opacity: isActive ? 0.45 : 0.85,
        }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none mt-1.5 h-2 w-11 rounded-full sm:w-14"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.22) 0%, transparent 72%)',
        }}
      />
    </Link>
  );
}

const GOOGLE_LETTERS: { char: string; color: string }[] = [
  { char: 'G', color: '#4285F4' },
  { char: 'O', color: '#EA4335' },
  { char: 'O', color: '#FBBC05' },
  { char: 'G', color: '#4285F4' },
  { char: 'L', color: '#34A853' },
  { char: 'E', color: '#EA4335' },
];

export function EditorialMagazine({
  activeStock,
  onActiveStockChange,
}: EditorialMagazineProps) {
  const displayMeta = activeStock
    ? EDITORIAL_WORD_MAP[activeStock.ticker]
    : {
        word: 'MAGNIFICENT',
        fontSize: 'clamp(96px, 14.8vw, 260px)',
        scaleY: 1.38,
      };

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden"
      style={{ backgroundColor: '#FAF9F6' }}
    >
      {/* Back Layer (z-10): Monumental Full-Width Tall Display Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[42%] z-10 flex -translate-y-1/2 items-center justify-center overflow-hidden select-none"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={displayMeta.word}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{
              opacity: activeStock ? 0.42 : 0.3,
              y: 0,
              scale: 1,
            }}
            exit={{ opacity: 0, y: -14, scale: 1.02 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="font-display inline-block leading-none font-black tracking-[-0.03em] whitespace-nowrap uppercase"
            style={{
              fontSize: displayMeta.fontSize,
              color:
                activeStock?.ticker === 'MSFT'
                  ? '#000000'
                  : activeStock
                    ? activeStock.brandColor
                    : '#64748B',
              transform: `scaleY(${displayMeta.scaleY})`,
              transformOrigin: 'center center',
            }}
          >
            {activeStock?.ticker === 'GOOGL'
              ? GOOGLE_LETTERS.map((item, i) => (
                  <span key={i} style={{ color: item.color }}>
                    {item.char}
                  </span>
                ))
              : displayMeta.word}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Middle Layer (z-20): Statue of Liberty Centerpiece (un-isolated for mix-blend-multiply) */}
      <div className="pointer-events-none relative flex min-h-0 w-full flex-1 items-center justify-center">
        <LibertyHero
          activeStock={activeStock}
          occludeBackgroundColor="#FAF9F6"
          paddingTopClass="pt-5"
        />
      </div>

      {/* Front Layer (z-30): Horizontal 3D Logo Row (Magnetic Dock) */}
      <nav
        aria-label="เลือกหุ้น 7 นางฟ้า"
        className="relative z-30 flex w-full max-w-[1160px] flex-wrap items-end justify-center gap-4 px-4 pb-12 sm:flex-nowrap sm:gap-7 sm:pb-14 lg:gap-11"
      >
        {ALL_STOCKS.map((stock) => (
          <DockLogoItem
            key={stock.ticker}
            stock={stock}
            isActive={activeStock?.ticker === stock.ticker}
            onSelect={onActiveStockChange}
          />
        ))}
      </nav>

      {/* Minimalist Editorial AI News Preview Strip (Bottom-Left, z-40) */}
      <div className="pointer-events-none fixed bottom-4 left-5 z-40 max-w-[calc(100vw-210px)]">
        <AnimatePresence mode="wait">
          {activeStock ? (
            <motion.div
              key={activeStock.ticker}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-xs shadow-lg backdrop-blur-xl"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: activeStock.brandColor }}
              />
              <span className="font-display shrink-0 font-extrabold text-slate-900">
                {activeStock.ticker}
              </span>
              <span className="truncate text-slate-600">
                <Sparkles
                  className="mr-1 inline h-3 w-3 align-text-top"
                  style={{ color: activeStock.brandColor }}
                />
                {activeStock.hoverTeaser}
              </span>
              <span className="hidden shrink-0 items-center gap-1 font-bold text-slate-900 sm:inline-flex">
                คลิกเพื่อดูวิเคราะห์
                <ArrowRight className="h-3 w-3" />
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="idle-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="hidden rounded-full border border-slate-200/60 bg-white/75 px-3.5 py-1.5 text-[11px] text-slate-500 backdrop-blur-md md:block"
            >
              ชี้โลโก้เพื่อดูพรีวิวข่าว AI • คลิกคบเพลิงเพื่อดูภาพรวมวันนี้
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
