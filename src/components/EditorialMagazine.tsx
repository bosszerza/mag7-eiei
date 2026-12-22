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

interface Palette3D {
  front: string;
  sideStart: [number, number, number];
  sideEnd: [number, number, number];
  topHighlight?: string;
}

interface Letter3DConfig {
  char: string;
  rotateY: number;
  rotateX: number;
  translateY: number;
  marginClass: string;
  shadowOffsetX: number;
  scale: number;
  palette?: Palette3D;
}

interface Stock3DWordConfig {
  fontSize: string;
  scaleY: number;
  slices: number;
  sliceStep: number;
  palette: Palette3D;
  letters: Letter3DConfig[];
}

const PALETTES_3D: Record<StockTicker, Palette3D> = {
  META: {
    front: '#1A6FE8',
    sideStart: [18, 83, 186],
    sideEnd: [7, 37, 89],
  },
  NVDA: {
    front: '#76B900',
    sideStart: [83, 133, 0],
    sideEnd: [36, 61, 0],
  },
  AAPL: {
    front: '#5C6470',
    sideStart: [58, 64, 74],
    sideEnd: [22, 26, 33],
  },
  MSFT: {
    front: '#1A1D24',
    sideStart: [13, 15, 20],
    sideEnd: [2, 3, 5],
    topHighlight: 'rgba(255, 255, 255, 0.34)',
  },
  GOOGL: {
    front: '#4285F4',
    sideStart: [39, 95, 194],
    sideEnd: [16, 49, 112],
  },
  AMZN: {
    front: '#FF9900',
    sideStart: [201, 110, 0],
    sideEnd: [105, 50, 0],
  },
  TSLA: {
    front: '#E31937',
    sideStart: [168, 13, 36],
    sideEnd: [82, 4, 16],
  },
};

const GOOGLE_LETTER_PALETTES: Palette3D[] = [
  { front: '#4285F4', sideStart: [39, 95, 194], sideEnd: [16, 49, 112] }, // G
  { front: '#EA4335', sideStart: [184, 42, 30], sideEnd: [99, 17, 10] },  // O
  { front: '#FBBC05', sideStart: [201, 144, 0], sideEnd: [110, 76, 0] },  // O
  { front: '#4285F4', sideStart: [39, 95, 194], sideEnd: [16, 49, 112] }, // G
  { front: '#34A853', sideStart: [32, 122, 56], sideEnd: [13, 62, 26] },  // L
  { front: '#EA4335', sideStart: [184, 42, 30], sideEnd: [99, 17, 10] },  // E
];

// Scoped 3D configuration for all 7 stocks (modeled directly on META's tuned 3D look)
const STOCK_3D_WORD_MAP: Record<StockTicker, Stock3DWordConfig> = {
  META: {
    fontSize: 'clamp(116px, 20vw, 340px)',
    scaleY: 1.26,
    slices: 28,
    sliceStep: 2.0,
    palette: PALETTES_3D.META,
    letters: [
      { char: 'M', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.075em]', shadowOffsetX: -12, scale: 1.04 },
      { char: 'E', rotateY: 22, rotateX: -3.5, translateY: 0, marginClass: 'mr-[1.5cm]', shadowOffsetX: -9, scale: 1.0 },
      { char: 'T', rotateY: -22, rotateX: -3.5, translateY: 0, marginClass: 'ml-[1.5cm]', shadowOffsetX: 9, scale: 1.0 },
      { char: 'A', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.075em]', shadowOffsetX: 12, scale: 1.04 },
    ],
  },
  NVDA: {
    fontSize: 'clamp(96px, 16.4vw, 278px)',
    scaleY: 1.28,
    slices: 24,
    sliceStep: 1.85,
    palette: PALETTES_3D.NVDA,
    letters: [
      { char: 'N', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.06em]', shadowOffsetX: -11, scale: 1.04 },
      { char: 'V', rotateY: 23, rotateX: -3.2, translateY: 4, marginClass: '-mr-[0.055em]', shadowOffsetX: -9, scale: 1.01 },
      { char: 'I', rotateY: 20, rotateX: -3.5, translateY: -2, marginClass: 'mr-[1.15cm]', shadowOffsetX: -7, scale: 0.99 },
      { char: 'D', rotateY: -20, rotateX: -3.5, translateY: -2, marginClass: 'ml-[1.15cm]', shadowOffsetX: 7, scale: 0.99 },
      { char: 'I', rotateY: -23, rotateX: -3.2, translateY: 4, marginClass: '-ml-[0.055em]', shadowOffsetX: 9, scale: 1.01 },
      { char: 'A', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.06em]', shadowOffsetX: 11, scale: 1.04 },
    ],
  },
  AAPL: {
    fontSize: 'clamp(104px, 17.8vw, 302px)',
    scaleY: 1.28,
    slices: 26,
    sliceStep: 1.9,
    palette: PALETTES_3D.AAPL,
    letters: [
      { char: 'A', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.065em]', shadowOffsetX: -12, scale: 1.04 },
      { char: 'P', rotateY: 21, rotateX: -3.5, translateY: 2, marginClass: 'mr-[0.02em]', shadowOffsetX: -8, scale: 1.0 },
      { char: 'P', rotateY: 0, rotateX: -3.5, translateY: -4, marginClass: 'mx-[0.03em]', shadowOffsetX: 0, scale: 0.97 },
      { char: 'L', rotateY: -21, rotateX: -3.5, translateY: 2, marginClass: 'ml-[0.02em]', shadowOffsetX: 8, scale: 1.0 },
      { char: 'E', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.065em]', shadowOffsetX: 12, scale: 1.04 },
    ],
  },
  MSFT: {
    fontSize: 'clamp(68px, 11.4vw, 192px)',
    scaleY: 1.34,
    slices: 20,
    sliceStep: 1.55,
    palette: PALETTES_3D.MSFT,
    letters: [
      { char: 'M', rotateY: 26, rotateX: -2.8, translateY: 12, marginClass: '-mr-[0.045em]', shadowOffsetX: -9, scale: 1.05 },
      { char: 'I', rotateY: 23, rotateX: -3.0, translateY: 7, marginClass: '-mr-[0.035em]', shadowOffsetX: -7, scale: 1.02 },
      { char: 'C', rotateY: 20, rotateX: -3.2, translateY: 3, marginClass: '-mr-[0.03em]', shadowOffsetX: -6, scale: 1.0 },
      { char: 'R', rotateY: 16, rotateX: -3.4, translateY: -1, marginClass: 'mr-[0.02em]', shadowOffsetX: -4, scale: 0.98 },
      { char: 'O', rotateY: 0, rotateX: -3.5, translateY: -4, marginClass: 'mx-[0.04em]', shadowOffsetX: 0, scale: 0.96 },
      { char: 'S', rotateY: -16, rotateX: -3.4, translateY: -1, marginClass: 'ml-[0.02em]', shadowOffsetX: 4, scale: 0.98 },
      { char: 'O', rotateY: -20, rotateX: -3.2, translateY: 3, marginClass: '-ml-[0.03em]', shadowOffsetX: 6, scale: 1.0 },
      { char: 'F', rotateY: -23, rotateX: -3.0, translateY: 7, marginClass: '-ml-[0.035em]', shadowOffsetX: 7, scale: 1.02 },
      { char: 'T', rotateY: -26, rotateX: -2.8, translateY: 12, marginClass: '-ml-[0.045em]', shadowOffsetX: 9, scale: 1.05 },
    ],
  },
  GOOGL: {
    fontSize: 'clamp(92px, 15.6vw, 266px)',
    scaleY: 1.28,
    slices: 24,
    sliceStep: 1.85,
    palette: PALETTES_3D.GOOGL,
    letters: [
      { char: 'G', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.055em]', shadowOffsetX: -11, scale: 1.04, palette: GOOGLE_LETTER_PALETTES[0] },
      { char: 'O', rotateY: 23, rotateX: -3.2, translateY: 4, marginClass: '-mr-[0.045em]', shadowOffsetX: -9, scale: 1.01, palette: GOOGLE_LETTER_PALETTES[1] },
      { char: 'O', rotateY: 20, rotateX: -3.5, translateY: -2, marginClass: 'mr-[1.15cm]', shadowOffsetX: -7, scale: 0.99, palette: GOOGLE_LETTER_PALETTES[2] },
      { char: 'G', rotateY: -20, rotateX: -3.5, translateY: -2, marginClass: 'ml-[1.15cm]', shadowOffsetX: 7, scale: 0.99, palette: GOOGLE_LETTER_PALETTES[3] },
      { char: 'L', rotateY: -23, rotateX: -3.2, translateY: 4, marginClass: '-ml-[0.045em]', shadowOffsetX: 9, scale: 1.01, palette: GOOGLE_LETTER_PALETTES[4] },
      { char: 'E', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.055em]', shadowOffsetX: 11, scale: 1.04, palette: GOOGLE_LETTER_PALETTES[5] },
    ],
  },
  AMZN: {
    fontSize: 'clamp(90px, 15.2vw, 258px)',
    scaleY: 1.28,
    slices: 24,
    sliceStep: 1.85,
    palette: PALETTES_3D.AMZN,
    letters: [
      { char: 'A', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.055em]', shadowOffsetX: -11, scale: 1.04 },
      { char: 'M', rotateY: 23, rotateX: -3.2, translateY: 4, marginClass: '-mr-[0.05em]', shadowOffsetX: -9, scale: 1.01 },
      { char: 'A', rotateY: 20, rotateX: -3.5, translateY: -2, marginClass: 'mr-[1.15cm]', shadowOffsetX: -7, scale: 0.99 },
      { char: 'Z', rotateY: -20, rotateX: -3.5, translateY: -2, marginClass: 'ml-[1.15cm]', shadowOffsetX: 7, scale: 0.99 },
      { char: 'O', rotateY: -23, rotateX: -3.2, translateY: 4, marginClass: '-ml-[0.05em]', shadowOffsetX: 9, scale: 1.01 },
      { char: 'N', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.055em]', shadowOffsetX: 11, scale: 1.04 },
    ],
  },
  TSLA: {
    fontSize: 'clamp(104px, 17.8vw, 302px)',
    scaleY: 1.28,
    slices: 26,
    sliceStep: 1.9,
    palette: PALETTES_3D.TSLA,
    letters: [
      { char: 'T', rotateY: 26, rotateX: -3, translateY: 10, marginClass: '-mr-[0.065em]', shadowOffsetX: -12, scale: 1.04 },
      { char: 'E', rotateY: 21, rotateX: -3.5, translateY: 2, marginClass: 'mr-[0.02em]', shadowOffsetX: -8, scale: 1.0 },
      { char: 'S', rotateY: 0, rotateX: -3.5, translateY: -4, marginClass: 'mx-[0.03em]', shadowOffsetX: 0, scale: 0.97 },
      { char: 'L', rotateY: -21, rotateX: -3.5, translateY: 2, marginClass: 'ml-[0.02em]', shadowOffsetX: 8, scale: 1.0 },
      { char: 'A', rotateY: -26, rotateX: -3, translateY: 10, marginClass: '-ml-[0.065em]', shadowOffsetX: 12, scale: 1.04 },
    ],
  },
};

function getSliceColor(palette: Palette3D, sliceIndex: number, totalSlices: number): string {
  const t = (sliceIndex - 1) / Math.max(1, totalSlices - 1);
  const [sr, sg, sb] = palette.sideStart;
  const [er, eg, eb] = palette.sideEnd;
  const r = Math.round(sr + (er - sr) * t);
  const g = Math.round(sg + (eg - sg) * t);
  const b = Math.round(sb + (eb - sb) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function Stock3DDisplayWord({ ticker }: { ticker: StockTicker }) {
  const wordCfg = STOCK_3D_WORD_MAP[ticker];

  return (
    <motion.div
      key={`${ticker}-3D`}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 1.02 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="font-display inline-flex items-end justify-center leading-none font-black whitespace-nowrap uppercase antialiased"
      style={{
        fontSize: wordCfg.fontSize,
        textRendering: 'geometricPrecision',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      {wordCfg.letters.map((cfg, letterIdx) => {
        const pal = cfg.palette ?? wordCfg.palette;
        const topHighlight = pal.topHighlight ?? 'rgba(255, 255, 255, 0.30)';

        return (
          <div
            key={`${ticker}-${letterIdx}-${cfg.char}`}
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
                transform: `translateY(${cfg.translateY}px) scale(${cfg.scale}) scaleY(${wordCfg.scaleY}) rotateX(${cfg.rotateX}deg) rotateY(${cfg.rotateY}deg)`,
                transformOrigin: 'center bottom',
              }}
            >
              {/* Shaded 3D Extrusion Slices (back -> near-front) */}
              {Array.from({ length: wordCfg.slices }, (_, idx) => {
                const depth = wordCfg.slices - idx;
                return (
                  <span
                    key={depth}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 inline-block select-none"
                    style={{
                      color: getSliceColor(pal, depth, wordCfg.slices),
                      transform: `translateZ(${-depth * wordCfg.sliceStep}px)`,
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
                  color: pal.front,
                  transform: 'translateZ(0.6px)',
                  textShadow: `0 -1px 0 ${topHighlight}, 0 1px 0 rgba(15, 23, 42, 0.35)`,
                }}
              >
                {cfg.char}
              </span>
            </div>
          </div>
        );
      })}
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
          activeStock
            ? 'top-[56%] -translate-y-1/2 overflow-visible px-6 py-8'
            : 'top-[42%] -translate-y-1/2 overflow-hidden'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeStock ? (
            <Stock3DDisplayWord key={`${activeStock.ticker}-3D`} ticker={activeStock.ticker} />
          ) : (
            <motion.span
              key={displayMeta.word}
              initial={{ opacity: 0, y: 18, scaleX: 0.97, scaleY: displayMeta.scaleY * 0.97 }}
              animate={{
                opacity: 0.68,
                y: 0,
                scaleX: 1,
                scaleY: displayMeta.scaleY,
              }}
              exit={{ opacity: 0, y: -14, scaleX: 1.02, scaleY: displayMeta.scaleY * 1.02 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="font-display inline-block leading-none font-black tracking-[0.02em] whitespace-nowrap uppercase antialiased"
              style={{
                fontSize: displayMeta.fontSize,
                color: '#334155',
                transformOrigin: 'center center',
                textRendering: 'geometricPrecision',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
              }}
            >
              {displayMeta.word}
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
