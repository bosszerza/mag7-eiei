import { useState } from 'react';
import { AnimatePresence, motion, useTransform } from 'framer-motion';
import { ArrowDown, Layers } from 'lucide-react';
import { ALL_STOCKS, STOCKS_DATA } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { LibertyHero } from './LibertyHero';
import { LibertyHero25D } from './LibertyHero25D';
import { useParallaxStage } from '../hooks/useParallaxStage';

interface EditorialMagazineProps {
  activeStock: StockProfile | null;
  onActiveStockChange: (stock: StockProfile | null) => void;
  lockedStock?: StockProfile | null;
  selectedTicker?: StockTicker;
  onSelectStock?: (stock: StockProfile) => void;
  onScrollToShowcase?: () => void;
}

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
  isHovered,
  isLocked,
  isSelected,
  onSelect,
  onPick,
}: {
  stock: StockProfile;
  isHovered: boolean;
  isLocked: boolean;
  isSelected: boolean;
  onSelect: (stock: StockProfile | null) => void;
  onPick: (stock: StockProfile) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const logoSrc = DOCK_LOGO_MAP[stock.ticker];

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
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

  const handleClick = () => {
    onSelect(stock);
    onPick(stock);
  };

  return (
    <button
      type="button"
      aria-label={`เลือกดูข้อมูล ${stock.name} (${stock.ticker})`}
      onClick={handleClick}
      onMouseEnter={() => onSelect(stock)}
      onFocus={() => onSelect(stock)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      onBlur={handleLeave}
      className="group relative flex cursor-pointer flex-col items-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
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
          y: isHovered ? -14 : isLocked ? -8 : 0,
          scale: isHovered ? 1.24 : isLocked ? 1.12 : 1,
          rotateX: isHovered ? tilt.rx : 0,
          rotateY: isHovered ? tilt.ry : 0,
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
          scaleX: isHovered ? 0.72 : isLocked ? 0.84 : 1,
          opacity: isHovered ? 0.45 : isLocked ? 0.62 : 0.85,
        }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none mt-1.5 h-2 w-11 rounded-full sm:w-14"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.22) 0%, transparent 72%)',
        }}
      />

      {/* Selected Ticker Subtle Indicator Dot */}
      <span
        aria-hidden="true"
        className="mt-1.5 h-1.5 w-1.5 rounded-full transition-all duration-300"
        style={{
          backgroundColor: isSelected ? stock.brandColor : 'transparent',
          transform: isSelected ? 'scale(1)' : 'scale(0.4)',
          opacity: isSelected ? 1 : 0,
        }}
      />
    </button>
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
  /** Em-based spacing so symmetry scales cleanly across every screen width */
  marginRight?: string;
  marginLeft?: string;
  shadowOffsetX: number;
  /** Shadow width relative to font size (e.g. narrow for I, wide for M/A/O) */
  shadowWidth?: string;
  scale: number;
  /** Optional horizontal scale to widen center keystone letter behind the statue */
  scaleX?: number;
  palette?: Palette3D;
}

interface Stock3DWordConfig {
  fontSize: string;
  scaleY: number;
  slices: number;
  sliceStep: number;
  /** Horizontal nudge so the statue pocket sits optically centered on screen */
  wordOffsetX?: string;
  /** Vertical floor nudge so shorter/longer words all stand on the same pedestal floor plane */
  baseOffsetY?: number;
  palette: Palette3D;
  letters: Letter3DConfig[];
}

const PALETTES_3D: Record<StockTicker, Palette3D> = {
  META: {
    front: '#1A6FE8',
    sideStart: [18, 86, 192],
    sideEnd: [7, 36, 90],
  },
  NVDA: {
    front: '#76B900',
    sideStart: [84, 138, 0],
    sideEnd: [33, 58, 0],
  },
  AAPL: {
    front: '#5E6673',
    sideStart: [60, 67, 78],
    sideEnd: [21, 25, 32],
    topHighlight: 'rgba(255, 255, 255, 0.36)',
  },
  MSFT: {
    front: '#1A1D24',
    sideStart: [14, 17, 22],
    sideEnd: [3, 4, 7],
    topHighlight: 'rgba(255, 255, 255, 0.34)',
  },
  GOOGL: {
    front: '#4285F4',
    sideStart: [39, 95, 194],
    sideEnd: [16, 49, 112],
  },
  AMZN: {
    front: '#FF9900',
    sideStart: [204, 112, 0],
    sideEnd: [104, 48, 0],
  },
  TSLA: {
    front: '#E31937',
    sideStart: [172, 14, 38],
    sideEnd: [80, 4, 16],
  },
};

const MSFT_QUAD_PALETTES: Palette3D[] = [
  { front: '#F25022', sideStart: [194, 52, 14], sideEnd: [94, 19, 4] },   // M - Red-Orange
  { front: '#F25022', sideStart: [194, 52, 14], sideEnd: [94, 19, 4] },   // I - Red-Orange
  { front: '#7FBA00', sideStart: [92, 140, 0], sideEnd: [39, 64, 0] },    // C - Green
  { front: '#7FBA00', sideStart: [92, 140, 0], sideEnd: [39, 64, 0] },    // R - Green
  { front: '#00A4EF', sideStart: [0, 120, 182], sideEnd: [0, 50, 86] },   // O - Blue
  { front: '#00A4EF', sideStart: [0, 120, 182], sideEnd: [0, 50, 86] },   // S - Blue
  { front: '#FFB900', sideStart: [202, 140, 0], sideEnd: [102, 66, 0] },  // O - Yellow
  { front: '#FFB900', sideStart: [202, 140, 0], sideEnd: [102, 66, 0] },  // F - Yellow
  { front: '#FFB900', sideStart: [202, 140, 0], sideEnd: [102, 66, 0] },  // T - Yellow
];

const GOOGLE_LETTER_PALETTES: Palette3D[] = [
  { front: '#4285F4', sideStart: [39, 95, 194], sideEnd: [16, 49, 112] }, // G
  { front: '#EA4335', sideStart: [188, 42, 30], sideEnd: [96, 16, 10] },  // O
  { front: '#FBBC05', sideStart: [204, 145, 0], sideEnd: [108, 72, 0] },  // O
  { front: '#4285F4', sideStart: [39, 95, 194], sideEnd: [16, 49, 112] }, // G
  { front: '#34A853', sideStart: [32, 124, 56], sideEnd: [13, 60, 26] },  // L
  { front: '#EA4335', sideStart: [188, 42, 30], sideEnd: [96, 16, 10] },  // E
];

/**
 * Unified 3D Amphitheater Arc configuration for all 7 stocks:
 * - Outer letters sweep forward (larger scale, lower baseline, steeper ±28°..±30° inward angle)
 *   revealing thick sculptural 3D outer walls that embrace the Statue of Liberty.
 * - Inner letters tuck slightly deeper & higher behind the wings with crisp top bevels.
 * - All gaps use responsive `em` units so left/right symmetry holds on every viewport size.
 */
const STOCK_3D_WORD_MAP: Record<StockTicker, Stock3DWordConfig> = {
  // 4 letters: ME [statue] TA
  META: {
    fontSize: 'clamp(120px, 20.6vw, 358px)',
    scaleY: 1.26,
    slices: 20,
    sliceStep: 2.5,
    wordOffsetX: '-0.08em',
    baseOffsetY: 0,
    palette: PALETTES_3D.META,
    letters: [
      { char: 'M', rotateY: 28, rotateX: -2.8, translateY: 14, marginRight: '-0.055em', shadowOffsetX: -14, shadowWidth: '1.08em', scale: 1.07 },
      { char: 'E', rotateY: 15, rotateX: -3.6, translateY: -5, marginRight: '0.28em', shadowOffsetX: -7, shadowWidth: '0.84em', scale: 0.98 },
      { char: 'T', rotateY: -15, rotateX: -3.6, translateY: -5, marginLeft: '0.26em', shadowOffsetX: 7, shadowWidth: '0.82em', scale: 0.98 },
      { char: 'A', rotateY: -28, rotateX: -2.8, translateY: 14, marginLeft: '-0.055em', shadowOffsetX: 14, shadowWidth: '1.06em', scale: 1.07 },
    ],
  },

  // 6 letters: NVI [statue] DIA (naturally symmetric 3 + 3)
  NVDA: {
    fontSize: 'clamp(98px, 16.8vw, 290px)',
    scaleY: 1.30,
    slices: 18,
    sliceStep: 2.35,
    wordOffsetX: '-0.06em',
    baseOffsetY: 14,
    palette: PALETTES_3D.NVDA,
    letters: [
      { char: 'N', rotateY: 29, rotateX: -2.6, translateY: 14, marginRight: '-0.045em', shadowOffsetX: -13, shadowWidth: '0.98em', scale: 1.07 },
      { char: 'V', rotateY: 21, rotateX: -3.2, translateY: 4, marginRight: '-0.04em', shadowOffsetX: -9, shadowWidth: '0.92em', scale: 1.01 },
      { char: 'I', rotateY: 13, rotateX: -3.8, translateY: -6, marginRight: '0.42em', shadowOffsetX: -5, shadowWidth: '0.52em', scale: 0.96 },
      { char: 'D', rotateY: -13, rotateX: -3.8, translateY: -6, marginLeft: '0.38em', shadowOffsetX: 5, shadowWidth: '0.94em', scale: 0.96 },
      { char: 'I', rotateY: -21, rotateX: -3.2, translateY: 4, marginLeft: '-0.03em', shadowOffsetX: 8, shadowWidth: '0.52em', scale: 1.01 },
      { char: 'A', rotateY: -29, rotateX: -2.6, translateY: 14, marginLeft: '-0.045em', shadowOffsetX: 13, shadowWidth: '1.02em', scale: 1.07 },
    ],
  },

  // 5 letters: AP [P behind statue] LE — 100% mirror-symmetrical amphitheater arc
  AAPL: {
    fontSize: 'clamp(116px, 19.4vw, 338px)',
    scaleY: 1.26,
    slices: 20,
    sliceStep: 2.45,
    wordOffsetX: '0em',
    baseOffsetY: 4,
    palette: PALETTES_3D.AAPL,
    letters: [
      { char: 'A', rotateY: 29, rotateX: -2.6, translateY: 14, marginRight: '-0.04em', shadowOffsetX: -14, shadowWidth: '1.04em', scale: 1.07 },
      { char: 'P', rotateY: 17, rotateX: -3.4, translateY: 2, marginRight: '0.03em', shadowOffsetX: -8, shadowWidth: '0.86em', scale: 1.0 },
      { char: 'P', rotateY: 0, rotateX: -4.2, translateY: -8, marginLeft: '0.02em', marginRight: '0.02em', shadowOffsetX: 0, shadowWidth: '0.94em', scale: 0.96, scaleX: 1.12 },
      { char: 'L', rotateY: -17, rotateX: -3.4, translateY: 2, marginLeft: '0.03em', shadowOffsetX: 8, shadowWidth: '0.82em', scale: 1.0 },
      { char: 'E', rotateY: -29, rotateX: -2.6, translateY: 14, marginLeft: '-0.03em', shadowOffsetX: 14, shadowWidth: '0.92em', scale: 1.07 },
    ],
  },

  // 9 letters: MICR [O halo behind statue] SOFT — 100% centered symmetrical 4 + 1 + 4 arc
  MSFT: {
    fontSize: 'clamp(76px, 13.0vw, 224px)',
    scaleY: 1.36,
    slices: 16,
    sliceStep: 2.15,
    wordOffsetX: '0.04em',
    baseOffsetY: 18,
    palette: PALETTES_3D.MSFT,
    letters: [
      { char: 'M', rotateY: 30, rotateX: -2.4, translateY: 16, marginRight: '-0.03em', shadowOffsetX: -11, shadowWidth: '1.04em', scale: 1.08, palette: MSFT_QUAD_PALETTES[0] },
      { char: 'I', rotateY: 24, rotateX: -2.9, translateY: 9, marginRight: '-0.02em', shadowOffsetX: -8, shadowWidth: '0.50em', scale: 1.04, palette: MSFT_QUAD_PALETTES[1] },
      { char: 'C', rotateY: 18, rotateX: -3.3, translateY: 3, marginRight: '-0.02em', shadowOffsetX: -6, shadowWidth: '0.88em', scale: 1.01, palette: MSFT_QUAD_PALETTES[2] },
      { char: 'R', rotateY: 11, rotateX: -3.7, translateY: -3, marginRight: '0.04em', shadowOffsetX: -4, shadowWidth: '0.88em', scale: 0.97, palette: MSFT_QUAD_PALETTES[3] },
      { char: 'O', rotateY: 0, rotateX: -4.2, translateY: -8, marginLeft: '0.02em', marginRight: '0.02em', shadowOffsetX: 0, shadowWidth: '1.08em', scale: 0.96, scaleX: 1.18, palette: MSFT_QUAD_PALETTES[4] },
      { char: 'S', rotateY: -11, rotateX: -3.7, translateY: -3, marginLeft: '0.04em', shadowOffsetX: 4, shadowWidth: '0.84em', scale: 0.97, palette: MSFT_QUAD_PALETTES[5] },
      { char: 'O', rotateY: -18, rotateX: -3.3, translateY: 3, marginLeft: '-0.02em', shadowOffsetX: 6, shadowWidth: '0.94em', scale: 1.01, palette: MSFT_QUAD_PALETTES[6] },
      { char: 'F', rotateY: -24, rotateX: -2.9, translateY: 9, marginLeft: '-0.02em', shadowOffsetX: 8, shadowWidth: '0.80em', scale: 1.04, palette: MSFT_QUAD_PALETTES[7] },
      { char: 'T', rotateY: -30, rotateX: -2.4, translateY: 16, marginLeft: '-0.03em', shadowOffsetX: 11, shadowWidth: '0.84em', scale: 1.08, palette: MSFT_QUAD_PALETTES[8] },
    ],
  },

  // 6 letters: GOO [statue] GLE (symmetric 3 + 3 multi-color)
  GOOGL: {
    fontSize: 'clamp(94px, 15.8vw, 274px)',
    scaleY: 1.30,
    slices: 18,
    sliceStep: 2.35,
    wordOffsetX: '-0.26em',
    baseOffsetY: 16,
    palette: PALETTES_3D.GOOGL,
    letters: [
      { char: 'G', rotateY: 29, rotateX: -2.6, translateY: 14, marginRight: '-0.045em', shadowOffsetX: -13, shadowWidth: '0.98em', scale: 1.07, palette: GOOGLE_LETTER_PALETTES[0] },
      { char: 'O', rotateY: 21, rotateX: -3.2, translateY: 4, marginRight: '-0.04em', shadowOffsetX: -9, shadowWidth: '0.96em', scale: 1.01, palette: GOOGLE_LETTER_PALETTES[1] },
      { char: 'O', rotateY: 13, rotateX: -3.8, translateY: -6, marginRight: '0.40em', shadowOffsetX: -6, shadowWidth: '0.96em', scale: 0.96, palette: GOOGLE_LETTER_PALETTES[2] },
      { char: 'G', rotateY: -13, rotateX: -3.8, translateY: -6, marginLeft: '0.40em', shadowOffsetX: 6, shadowWidth: '0.98em', scale: 0.96, palette: GOOGLE_LETTER_PALETTES[3] },
      { char: 'L', rotateY: -21, rotateX: -3.2, translateY: 4, marginLeft: '-0.035em', shadowOffsetX: 9, shadowWidth: '0.80em', scale: 1.01, palette: GOOGLE_LETTER_PALETTES[4] },
      { char: 'E', rotateY: -29, rotateX: -2.6, translateY: 14, marginLeft: '-0.04em', shadowOffsetX: 13, shadowWidth: '0.90em', scale: 1.07, palette: GOOGLE_LETTER_PALETTES[5] },
    ],
  },

  // 6 letters: AMA [statue] ZON (symmetric 3 + 3)
  AMZN: {
    fontSize: 'clamp(92px, 15.4vw, 268px)',
    scaleY: 1.30,
    slices: 18,
    sliceStep: 2.35,
    wordOffsetX: '-0.10em',
    baseOffsetY: 16,
    palette: PALETTES_3D.AMZN,
    letters: [
      { char: 'A', rotateY: 29, rotateX: -2.6, translateY: 14, marginRight: '-0.055em', shadowOffsetX: -13, shadowWidth: '1.02em', scale: 1.07 },
      { char: 'M', rotateY: 21, rotateX: -3.2, translateY: 4, marginRight: '-0.05em', shadowOffsetX: -9, shadowWidth: '1.06em', scale: 1.01 },
      { char: 'A', rotateY: 13, rotateX: -3.8, translateY: -6, marginRight: '0.40em', shadowOffsetX: -6, shadowWidth: '0.98em', scale: 0.96 },
      { char: 'Z', rotateY: -13, rotateX: -3.8, translateY: -6, marginLeft: '0.40em', shadowOffsetX: 6, shadowWidth: '0.86em', scale: 0.96 },
      { char: 'O', rotateY: -21, rotateX: -3.2, translateY: 4, marginLeft: '-0.04em', shadowOffsetX: 9, shadowWidth: '0.96em', scale: 1.01 },
      { char: 'N', rotateY: -29, rotateX: -2.6, translateY: 14, marginLeft: '-0.045em', shadowOffsetX: 13, shadowWidth: '0.98em', scale: 1.07 },
    ],
  },

  // 5 letters: TE [S behind statue] LA — 100% mirror-symmetrical amphitheater arc
  TSLA: {
    fontSize: 'clamp(116px, 19.4vw, 338px)',
    scaleY: 1.26,
    slices: 20,
    sliceStep: 2.45,
    wordOffsetX: '0em',
    baseOffsetY: 4,
    palette: PALETTES_3D.TSLA,
    letters: [
      { char: 'T', rotateY: 29, rotateX: -2.6, translateY: 14, marginRight: '-0.015em', shadowOffsetX: -14, shadowWidth: '0.86em', scale: 1.07 },
      { char: 'E', rotateY: 17, rotateX: -3.4, translateY: 2, marginRight: '0.03em', shadowOffsetX: -8, shadowWidth: '0.88em', scale: 1.0 },
      { char: 'S', rotateY: 0, rotateX: -4.2, translateY: -8, marginLeft: '0.02em', marginRight: '0.02em', shadowOffsetX: 0, shadowWidth: '0.94em', scale: 0.96, scaleX: 1.14 },
      { char: 'L', rotateY: -17, rotateX: -3.4, translateY: 2, marginLeft: '0.03em', shadowOffsetX: 8, shadowWidth: '0.80em', scale: 1.0 },
      { char: 'A', rotateY: -29, rotateX: -2.6, translateY: 14, marginLeft: '-0.04em', shadowOffsetX: 14, shadowWidth: '1.04em', scale: 1.07 },
    ],
  },
};

function getSliceColor(palette: Palette3D, sliceIndex: number, totalSlices: number): string {
  const linear = (sliceIndex - 1) / Math.max(1, totalSlices - 1);
  // Ease-out shading curve keeps near-front bevel crisp and deepens smoothly toward the back wall
  const t = Math.pow(linear, 0.85);
  const [sr, sg, sb] = palette.sideStart;
  const [er, eg, eb] = palette.sideEnd;
  const r = Math.round(sr + (er - sr) * t);
  const g = Math.round(sg + (eg - sg) * t);
  const b = Math.round(sb + (eb - sb) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function Stock3DDisplayWord({ ticker }: { ticker: StockTicker }) {
  const wordCfg = STOCK_3D_WORD_MAP[ticker];
  const baseOffsetY = wordCfg.baseOffsetY ?? 0;

  return (
    <motion.div
      key={`${ticker}-3D`}
      initial={{ opacity: 0, y: baseOffsetY + 18, scale: 0.97 }}
      animate={{ opacity: 1, y: baseOffsetY, scale: 1 }}
      exit={{ opacity: 0, y: baseOffsetY - 14, scale: 1.02 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="font-display inline-flex items-end justify-center leading-none font-black whitespace-nowrap uppercase antialiased"
      style={{
        fontSize: wordCfg.fontSize,
        marginLeft: wordCfg.wordOffsetX,
        textRendering: 'geometricPrecision',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      {wordCfg.letters.map((cfg, letterIdx) => {
        const pal = cfg.palette ?? wordCfg.palette;
        const topHighlight = pal.topHighlight ?? 'rgba(255, 255, 255, 0.32)';
        const shadowWidth = cfg.shadowWidth ?? '0.94em';

        return (
          <div
            key={`${ticker}-${letterIdx}-${cfg.char}`}
            className="relative inline-flex items-end justify-center"
            style={{
              perspective: '900px',
              perspectiveOrigin: '50% 56%',
              marginRight: cfg.marginRight,
              marginLeft: cfg.marginLeft,
            }}
          >
            {/* Layer 1: Wide Soft Ambient Studio Floor Shadow */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[0.06em] left-1/2 -z-20 h-[0.16em] rounded-full"
              style={{
                width: `calc(${shadowWidth} * 1.38)`,
                transform: `translateX(calc(-50% + ${cfg.shadowOffsetX * 1.35}px)) translateY(${cfg.translateY + 4}px)`,
                background:
                  'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.13) 0%, rgba(15, 23, 42, 0.05) 48%, transparent 76%)',
              }}
            />

            {/* Layer 2: Tight Contact Occlusion Shadow directly under the 3D letter base */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[0.105em] left-1/2 -z-10 h-[0.075em] rounded-full"
              style={{
                width: shadowWidth,
                transform: `translateX(calc(-50% + ${cfg.shadowOffsetX * 0.85}px)) translateY(${cfg.translateY}px)`,
                background:
                  'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.28) 0%, rgba(15, 23, 42, 0.11) 46%, transparent 74%)',
              }}
            />

            {/* 3D Extruded Letter Stack */}
            <div
              className="relative inline-block"
              style={{
                transformStyle: 'preserve-3d',
                transform: `translateY(${cfg.translateY}px) scale(${cfg.scale}) scaleX(${cfg.scaleX ?? 1}) scaleY(${wordCfg.scaleY}) rotateX(${cfg.rotateX}deg) rotateY(${cfg.rotateY}deg)`,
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

              {/* Crisp Front Face with Subtle Studio Rim Highlight */}
              <span
                className="relative inline-block"
                style={{
                  color: pal.front,
                  transform: 'translateZ(0.6px)',
                  textShadow: `0 -1.5px 0 ${topHighlight}, 0 1px 0 rgba(15, 23, 42, 0.36)`,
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
  lockedStock = null,
  selectedTicker,
  onSelectStock,
  onScrollToShowcase,
}: EditorialMagazineProps) {
  const [renderMode, setRenderMode] = useState<'2.5d' | '2d'>('2.5d');
  const parallax = useParallaxStage();

  // Hover previews temporarily; leaving returns smoothly to the clicked/locked 3D typography
  const displayedStock = activeStock ?? lockedStock;

  const handleLogoActivate = (stock: StockProfile) => {
    onSelectStock?.(stock);
  };

  const handleWatchlistSelect = (ticker: StockTicker) => {
    const target = STOCKS_DATA[ticker];
    if (target) onSelectStock?.(target);
  };

  // Back-plane 3D typography counter-shifts behind the wings & statue for authentic depth
  const wordParallaxX = useTransform(parallax.smoothX, [-0.5, 0.5], [24, -24]);
  const wordParallaxY = useTransform(parallax.smoothY, [-0.5, 0.5], [12, -12]);

  return (
    <div
      onPointerMove={renderMode === '2.5d' ? parallax.onPointerMove : undefined}
      onPointerLeave={renderMode === '2.5d' ? parallax.onPointerLeave : undefined}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden"
      style={{ backgroundColor: '#FFFFFF' }}
    >

      {/* Back Layer (z-10): Monumental Full-Width 3D Display Typography (preview on hover, locked on click) */}
      <motion.div
        aria-hidden="true"
        style={
          renderMode === '2.5d' && !parallax.reducedMotion
            ? { x: wordParallaxX, y: wordParallaxY }
            : undefined
        }
        className="pointer-events-none absolute inset-x-0 top-[56%] z-10 flex -translate-y-1/2 items-center justify-center overflow-visible px-6 py-8 select-none"
      >
        <AnimatePresence mode="wait">
          {displayedStock && (
            <Stock3DDisplayWord
              key={`${displayedStock.ticker}-3D`}
              ticker={displayedStock.ticker}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Middle Layer (z-20): Statue of Liberty Centerpiece (2.5D Multi-Plane default / 2D Video compare) */}
      <div className="pointer-events-none relative flex min-h-0 w-full flex-1 items-center justify-center">
        {renderMode === '2.5d' ? (
          <LibertyHero25D
            activeStock={displayedStock}
            smoothX={parallax.smoothX}
            smoothY={parallax.smoothY}
            reducedMotion={parallax.reducedMotion}
            paddingTopClass="pt-5"
            onSelectTicker={handleWatchlistSelect}
          />
        ) : (
          <LibertyHero
            activeStock={displayedStock}
            occludeBackgroundColor="#FFFFFF"
            paddingTopClass="pt-5"
            onSelectTicker={handleWatchlistSelect}
          />
        )}
      </div>

      {/* Front Layer (z-30): Horizontal 3D Logo Row (Magnetic Dock) */}
      <nav
        aria-label="เลือกหุ้น 7 นางฟ้า"
        className="relative z-30 flex w-full max-w-[1160px] flex-wrap items-end justify-center gap-4 px-4 pb-11 sm:flex-nowrap sm:gap-7 sm:pb-13 lg:gap-11"
      >
        {ALL_STOCKS.map((stock) => (
          <DockLogoItem
            key={stock.ticker}
            stock={stock}
            isHovered={activeStock?.ticker === stock.ticker}
            isLocked={lockedStock?.ticker === stock.ticker}
            isSelected={selectedTicker === stock.ticker}
            onSelect={onActiveStockChange}
            onPick={handleLogoActivate}
          />
        ))}
      </nav>

      {/* Subtle Bottom-Center Scroll Cue to Selected Stock Showcase */}
      {selectedTicker && onScrollToShowcase && (
        <button
          type="button"
          onClick={onScrollToShowcase}
          className="group absolute bottom-3.5 left-1/2 z-30 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/88 px-3.5 py-1 text-[11px] font-medium text-slate-600 shadow-xs backdrop-blur-md transition-all hover:border-slate-300 hover:bg-white hover:text-slate-950"
        >
          <span>เลื่อนลงดูข้อมูล {selectedTicker}</span>
          <ArrowDown className="h-3 w-3 transition-transform duration-300 group-hover:translate-y-0.5" />
        </button>
      )}

      {/* Discreet Bottom-Left 2.5D / 2D Comparison Toggle (anchored inside Hero so it scrolls away cleanly under Navbar) */}
      <div
        role="group"
        aria-label="สลับโหมดแสดงผลเทพี"
        className="absolute bottom-4 left-5 z-30 flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/88 p-1 shadow-md backdrop-blur-xl"
      >
        <span className="hidden items-center gap-1 pl-2 pr-1 text-[11px] font-medium text-slate-400 sm:inline-flex">
          <Layers className="h-3 w-3" />
          มิติ
        </span>
        {(
          [
            { id: '2.5d', label: '2.5D' },
            { id: '2d', label: '2D เดิม' },
          ] as const
        ).map((opt) => {
          const active = renderMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRenderMode(opt.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
