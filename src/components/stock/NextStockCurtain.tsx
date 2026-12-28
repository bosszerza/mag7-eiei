import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { StockProfile, StockTicker } from '../../types/stock';
import {
  getDisplayAccent,
  hexToRgba,
  LOGO_3D_MAP,
  MOTION_EASE,
} from './stockTheme';

interface NextStockCurtainProps {
  nextStock: StockProfile;
  onSelectNext: (ticker: StockTicker) => void;
}

const NEXT_DISPLAY_NAME: Record<StockTicker, string> = {
  NVDA: 'NVIDIA',
  AAPL: 'APPLE',
  MSFT: 'MICROSOFT',
  GOOGL: 'ALPHABET',
  AMZN: 'AMAZON',
  META: 'META',
  TSLA: 'TESLA',
};

/**
 * Section 5 — Next Exhibition Footer
 * Pure light marble/white gallery colophon with 1px hairline top border (ZERO dark background).
 * Reveals the next Magnificent Seven exhibition with oversized faint serif typography
 * and floating miniature 3D logo.
 */
export function NextStockCurtain({
  nextStock,
  onSelectNext,
}: NextStockCurtainProps) {
  const accent = getDisplayAccent(nextStock);
  const displayName = NEXT_DISPLAY_NAME[nextStock.ticker];

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: MOTION_EASE }}
      className="relative z-20 border-t border-neutral-200/80 bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-5 pt-16 pb-24 sm:px-8 sm:pt-24 sm:pb-28 lg:px-12">
        <button
          type="button"
          onClick={() => onSelectNext(nextStock.ticker)}
          className="group relative flex w-full cursor-pointer items-center justify-between gap-6 overflow-hidden border border-neutral-200/80 bg-[#FAF9F7] px-7 py-10 text-left transition-all duration-500 hover:border-neutral-300 hover:bg-white sm:px-12 sm:py-14"
        >
          {/* Ultra-Subtle Hover Brand Sunlight Wash */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 h-64 w-64 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(
                accent,
                0.14,
              )} 0%, transparent 70%)`,
            }}
          />

          {/* Top 2px Accent Hairline Sweep on Hover */}
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 h-[2px] w-0 transition-all duration-500 ease-out group-hover:w-full"
            style={{ backgroundColor: accent }}
          />

          {/* Left: Exhibition Label + Faint Oversized Next Company Name */}
          <div className="relative z-10 min-w-0 flex-1">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
              <span>EXHIBITION ถัดไป</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5"
                style={{ color: accent }}
              />
              <span
                className="font-display font-bold tracking-[0.12em]"
                style={{ color: accent }}
              >
                {nextStock.ticker}
              </span>
            </div>

            <div className="mt-3 overflow-hidden">
              <span className="font-editorial block text-5xl leading-[0.94] font-semibold tracking-[-0.02em] text-neutral-900/18 uppercase transition-colors duration-500 group-hover:text-neutral-900/85 sm:text-7xl lg:text-[88px]">
                {displayName}
              </span>
            </div>

            <p className="mt-4 max-w-xl text-xs leading-relaxed text-neutral-500 sm:text-sm">
              <strong className="font-semibold text-neutral-800">
                {nextStock.name}
              </strong>{' '}
              — {nextStock.thaiSubtitle}
            </p>
          </div>

          {/* Right: Floating Miniature 3D Logo with Soft Contact Shadow */}
          <div className="relative z-10 hidden shrink-0 flex-col items-center sm:flex">
            <img
              src={LOGO_3D_MAP[nextStock.ticker]}
              alt={`${nextStock.name} 3D Logo`}
              draggable={false}
              className="h-24 w-24 object-contain drop-shadow-[0_14px_22px_rgba(15,23,42,0.12)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-106 lg:h-28 lg:w-28"
            />
            <span
              aria-hidden="true"
              className="mt-2 h-2 w-16 rounded-full opacity-60 blur-[2px] transition-all duration-500 group-hover:scale-x-75 group-hover:opacity-35"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(15,23,42,0.22) 0%, transparent 72%)',
              }}
            />
          </div>
        </button>

        {/* Clean Marble Educational Colophon */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-neutral-200/70 pt-6 text-[11px] text-neutral-400 sm:flex-row">
          <span>MAG 7 THAI · Neoclassical Museum Editorial</span>
          <span>ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน</span>
        </div>
      </div>
    </motion.footer>
  );
}
