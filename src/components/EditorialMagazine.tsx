import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ALL_STOCKS } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { LibertyHero } from './LibertyHero';
import { TopographyBackground } from './backgrounds/TopographyBackground';
import { GrainientBackground } from './backgrounds/GrainientBackground';
import { DotGridBackground } from './backgrounds/DotGridBackground';

type EditorialBgMode = 'topography' | 'grainient' | 'dotgrid' | 'none';

const EDITORIAL_BG_OPTIONS: { id: EditorialBgMode; label: string }[] = [
  { id: 'topography', label: 'Topography' },
  { id: 'grainient', label: 'Grainient' },
  { id: 'dotgrid', label: 'Dot Grid' },
  { id: 'none', label: 'Plain' },
];

interface EditorialMagazineProps {
  activeStock: StockProfile | null;
  onActiveStockChange: (stock: StockProfile | null) => void;
}

const EDITORIAL_WORD_MAP: Record<
  StockTicker,
  { word: string; fontSize: string; scaleY: number }
> = {
  NVDA: { word: 'NVIDIA', fontSize: 'clamp(115px, 20.5vw, 355px)', scaleY: 1.28 },
  AAPL: { word: 'APPLE', fontSize: 'clamp(115px, 21.5vw, 370px)', scaleY: 1.28 },
  MSFT: { word: 'MICROSOFT', fontSize: 'clamp(82px, 13.8vw, 240px)', scaleY: 1.32 },
  GOOGL: { word: 'GOOGLE', fontSize: 'clamp(108px, 19.2vw, 335px)', scaleY: 1.28 },
  AMZN: { word: 'AMAZON', fontSize: 'clamp(108px, 18.8vw, 325px)', scaleY: 1.28 },
  META: { word: 'META', fontSize: 'clamp(125px, 23vw, 385px)', scaleY: 1.26 },
  TSLA: { word: 'TESLA', fontSize: 'clamp(115px, 21vw, 355px)', scaleY: 1.28 },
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

// Scoped 3D configuration exclusively for META (matched to public/ref/ref4.png)
const META_3D_LETTERS = [
  { char: 'M', rotateY: 23, rotateX: -2, translateY: 10, marginClass: '-mr-[0.11em]', shadowOffsetX: -10, scale: 1.04 },
  { char: 'E', rotateY: 14, rotateX: -1.5, translateY: 0, marginClass: '-mr-[0.02em]', shadowOffsetX: -5, scale: 0.99 },
  { char: 'T', rotateY: -14, rotateX: -1.5, translateY: 0, marginClass: '-ml-[0.02em]', shadowOffsetX: 5, scale: 0.99 },
  { char: 'A', rotateY: -23, rotateX: -2, translateY: 10, marginClass: '-ml-[0.11em]', shadowOffsetX: 10, scale: 1.04 },
] as const;

const META_EXTRUSION_SLICES = 24;

function getMetaSliceColor(sliceIndex: number): string {
  const t = (sliceIndex - 1) / Math.max(1, META_EXTRUSION_SLICES - 1);
  // Crisp shaded Meta blue gradient from #1253BA (front bevel) to #072559 (deep back)
  const r = Math.round(18 + (7 - 18) * t);
  const g = Math.round(83 + (37 - 83) * t);
  const b = Math.round(186 + (89 - 186) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function Meta3DDisplayWord() {
  return (
    <motion.div
      key="META-3D"
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 1.02 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="font-display inline-flex items-end justify-center leading-none font-black whitespace-nowrap uppercase antialiased"
      style={{
        fontSize: 'clamp(108px, 18.2vw, 305px)',
        textRendering: 'geometricPrecision',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      {META_3D_LETTERS.map((cfg) => (
        <div
          key={cfg.char}
          className={`relative inline-flex items-end justify-center ${cfg.marginClass}`}
          style={{
            perspective: '920px',
            perspectiveOrigin: '50% 55%',
          }}
        >
          {/* Grounded Studio Contact Shadow pinned directly at the visual letter baseline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[0.11em] left-1/2 -z-10 h-[0.075em] w-[0.92em] rounded-full blur-[6px]"
            style={{
              transform: `translateX(calc(-50% + ${cfg.shadowOffsetX}px)) translateY(${cfg.translateY}px)`,
              background:
                'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.24) 0%, rgba(15, 23, 42, 0.08) 55%, transparent 80%)',
            }}
          />

          {/* 3D Extruded Letter Stack */}
          <div
            className="relative inline-block"
            style={{
              transformStyle: 'preserve-3d',
              transform: `translateY(${cfg.translateY}px) scale(${cfg.scale}) scaleY(1.2) rotateX(${cfg.rotateX}deg) rotateY(${cfg.rotateY}deg)`,
              transformOrigin: 'center bottom',
            }}
          >
            {/* Shaded 3D Extrusion Slices (back -> near-front) */}
            {Array.from({ length: META_EXTRUSION_SLICES }, (_, idx) => {
              const depth = META_EXTRUSION_SLICES - idx;
              return (
                <span
                  key={depth}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 inline-block select-none"
                  style={{
                    color: getMetaSliceColor(depth),
                    transform: `translateZ(${-depth * 1.9}px)`,
                  }}
                >
                  {cfg.char}
                </span>
              );
            })}

            {/* Crisp Front Face */}
            <span
              className="relative inline-block"
              style={{
                color: '#1A6FE8',
                transform: 'translateZ(0.6px)',
                textShadow:
                  '0 -1px 0 rgba(255, 255, 255, 0.30), 0 1px 0 rgba(9, 52, 130, 0.40)',
              }}
            >
              {cfg.char}
            </span>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

export function EditorialMagazine({
  activeStock,
  onActiveStockChange,
}: EditorialMagazineProps) {
  const [bgMode, setBgMode] = useState<EditorialBgMode>('topography');

  const displayMeta = activeStock
    ? EDITORIAL_WORD_MAP[activeStock.ticker]
    : {
        word: 'MAGNIFICENT',
        fontSize: 'clamp(80px, 12.6vw, 220px)',
        scaleY: 1.34,
      };

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden"
      style={{ backgroundColor: '#FAF9F6' }}
    >
      {/* Background Layer (z-0): Swappable React Bits-style Backgrounds */}
      {bgMode === 'topography' && (
        <TopographyBackground
          color="#64748B"
          accentColor={activeStock?.brandColor ?? null}
          className="z-0"
        />
      )}
      {bgMode === 'grainient' && (
        <GrainientBackground
          accentColor={activeStock?.brandColor ?? null}
          className="z-0"
        />
      )}
      {bgMode === 'dotgrid' && (
        <DotGridBackground
          baseColor="#C6C4BC"
          activeColor={activeStock?.brandColor ?? null}
          className="z-0"
        />
      )}

      {/* Temporary Top-Right Background Switcher Pill (z-50) */}
      <div
        role="group"
        aria-label="สลับพื้นหลัง React Bits"
        className="fixed top-[82px] right-5 z-50 flex items-center gap-1 rounded-full border border-slate-200/85 bg-white/88 p-1 shadow-md backdrop-blur-xl"
      >
        <span className="hidden px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:inline">
          BG
        </span>
        {EDITORIAL_BG_OPTIONS.map((opt) => {
          const isSelected = bgMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setBgMode(opt.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {/* Back Layer (z-10): Monumental Full-Width Tall Display Typography */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 z-10 flex items-center justify-center select-none ${
          activeStock?.ticker === 'META'
            ? 'top-[58%] -translate-y-1/2 overflow-visible px-6 py-8'
            : 'top-[42%] -translate-y-1/2 overflow-hidden'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeStock?.ticker === 'META' ? (
            <Meta3DDisplayWord key="META-3D" />
          ) : (
            <motion.span
              key={displayMeta.word}
              initial={{ opacity: 0, y: 18, scaleX: 0.97, scaleY: displayMeta.scaleY * 0.97 }}
              animate={{
                opacity: activeStock ? 0.88 : 0.68,
                y: 0,
                scaleX: 1,
                scaleY: displayMeta.scaleY,
              }}
              exit={{ opacity: 0, y: -14, scaleX: 1.02, scaleY: displayMeta.scaleY * 1.02 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="font-display inline-block leading-none font-black tracking-[0.02em] whitespace-nowrap uppercase antialiased"
              style={{
                fontSize: displayMeta.fontSize,
                color:
                  activeStock?.ticker === 'MSFT'
                    ? '#000000'
                    : activeStock
                      ? activeStock.brandColor
                      : '#334155',
                transformOrigin: 'center center',
                textRendering: 'geometricPrecision',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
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
          )}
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
