import type { StockProfile, StockTicker } from '../../types/stock';

export type StockSectionId = 'news' | 'events' | 'revenue' | 'financials';

export interface StockNavSection {
  id: StockSectionId;
  number: string;
  label: string;
  shortLabel: string;
}

export const STOCK_SECTIONS: StockNavSection[] = [
  { id: 'news', number: '01', label: 'ข่าว & สรุป AI', shortLabel: 'ข่าว AI' },
  { id: 'events', number: '02', label: 'อีเวนต์สำคัญ', shortLabel: 'อีเวนต์' },
  { id: 'revenue', number: '03', label: 'สัดส่วนรายได้', shortLabel: 'รายได้' },
  { id: 'financials', number: '04', label: 'สถิติการเงิน', shortLabel: 'การเงิน' },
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

export const HQ_IMAGE_MAP: Record<StockTicker, string> = {
  NVDA: '/images/hq/nvda.jpg',
  AAPL: '/images/hq/aapl.jpg',
  MSFT: '/images/hq/msft.jpg',
  GOOGL: '/images/hq/googl.jpg',
  AMZN: '/images/hq/amzn.jpg',
  META: '/images/hq/meta.jpg',
  TSLA: '/images/hq/tsla.jpg',
};

// Per-logo ground shadow calibration matched to each WebP bounding edge
export const HERO_SHADOW_CLASS_MAP: Record<StockTicker, string> = {
  NVDA: '-mt-4 w-32 sm:-mt-5 sm:w-36 lg:-mt-6 lg:w-40',
  AAPL: '-mt-1 w-24 sm:-mt-1 sm:w-30',
  MSFT: '-mt-3 w-28 sm:-mt-4 sm:w-34 lg:-mt-5 lg:w-36',
  GOOGL: '-mt-1 w-24 sm:-mt-1 sm:w-30',
  AMZN: '-mt-1 w-32 sm:-mt-1 sm:w-38',
  META: '-mt-5 w-32 sm:-mt-6 sm:w-38 lg:-mt-6 lg:w-40',
  TSLA: '-mt-1 w-18 sm:-mt-1 sm:w-22',
};

export const GOOGLE_TICKER_COLORS = [
  '#4285F4', // G
  '#EA4335', // O
  '#FBBC05', // O
  '#4285F4', // G
  '#34A853', // L
];

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export function getDisplayAccent(stock: StockProfile): string {
  if (stock.ticker === 'MSFT') return '#0078D4';
  if (stock.ticker === 'AAPL') return '#1E293B';
  if (stock.ticker === 'AMZN') return '#D97706';
  return stock.brandColor;
}

/**
 * Lighter brand accent calibrated for dark surfaces (e.g. Hero scrim, Obsidian Keynote band).
 */
export function getDarkSurfaceAccent(stock: StockProfile): string {
  if (stock.ticker === 'AAPL') return '#E2E8F0';
  if (stock.ticker === 'MSFT') return '#38BDF8';
  if (stock.ticker === 'AMZN') return '#FBBF24';
  if (stock.ticker === 'META') return '#60A5FA';
  if (stock.ticker === 'GOOGL') return '#60A5FA';
  if (stock.ticker === 'NVDA') return '#A3E635';
  if (stock.ticker === 'TSLA') return '#FB7185';
  return stock.brandColor;
}

/**
 * Converts a 6-digit hex color to rgba() for subtle editorial radial glows & tonal bars.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return `rgba(15, 23, 42, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(15, 23, 42, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Returns refined tonal shades of the stock's brand accent for revenue bars.
 */
export function getBrandTonalColor(stock: StockProfile, index: number): string {
  const accent = getDisplayAccent(stock);
  const alphas = [1, 0.72, 0.5, 0.34, 0.22];
  const alpha = alphas[index] ?? 0.2;
  return hexToRgba(accent, alpha);
}

let visualsPreloaded = false;
const preloadedImages: HTMLImageElement[] = [];

/**
 * Preloads and decodes all 7 3D WebP logos, 7 HQ architectural photos, and keynote stage
 * so switching stocks has zero decode flash.
 */
export function preloadStockLogos(): void {
  if (visualsPreloaded || typeof window === 'undefined') return;
  visualsPreloaded = true;

  const sources = [
    ...Object.values(LOGO_3D_MAP),
    ...Object.values(HQ_IMAGE_MAP),
    '/images/editorial/keynote-banner.jpg',
  ];

  sources.forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {
        // Ignore decode rejection for unsupported environments
      });
    }
    preloadedImages.push(img);
  });
}
