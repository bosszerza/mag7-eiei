import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import type { StockProfile, StockTicker } from '../../types/stock';
import {
  getDarkSurfaceAccent,
  GOOGLE_TICKER_COLORS,
  hexToRgba,
  LOGO_3D_MAP,
  MOTION_EASE,
} from './stockTheme';

interface NextStockCurtainProps {
  nextStock: StockProfile;
  onSelectNext: (ticker: StockTicker) => void;
}

/**
 * Chapter 5 — Full-Bleed Architectural Next Stock Curtain
 * Reveals the next Magnificent Seven company's HQ photograph and sculpted 3D logo
 * for a magazine-grade chapter transition.
 */
export function NextStockCurtain({
  nextStock,
  onSelectNext,
}: NextStockCurtainProps) {
  const darkAccent = getDarkSurfaceAccent(nextStock);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: MOTION_EASE }}
      className="pt-4 pb-16"
    >
      <button
        type="button"
        onClick={() => onSelectNext(nextStock.ticker)}
        className="group relative flex min-h-[230px] w-full cursor-pointer items-center justify-between gap-6 overflow-hidden rounded-[26px] bg-neutral-950 px-7 py-8 text-left text-white transition-all sm:min-h-[268px] sm:rounded-[30px] sm:px-12 sm:py-10"
      >
        {/* Next Company HQ Architectural Photo (softly revealed + slow zoom on hover) */}
        <img
          src={nextStock.hqImage}
          alt={nextStock.hqName}
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-55"
        />

        {/* Deep Editorial Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(10, 12, 16, 0.92) 0%, rgba(10, 12, 16, 0.72) 55%, rgba(10, 12, 16, 0.45) 100%)',
          }}
        />

        {/* Subtle Hover Brand Radial Wash */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-16 h-64 w-64 rounded-full opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-80"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(
              darkAccent,
              0.38,
            )} 0%, transparent 70%)`,
          }}
        />

        {/* Left Narrative */}
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-white/55 uppercase">
            <span>NEXT MONOGRAPH</span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1 normal-case tracking-normal text-white/70">
              <MapPin className="h-3 w-3" />
              {nextStock.hqName}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="font-display text-xl font-bold text-white/90 sm:text-2xl">
              หุ้นนางฟ้าตัวถัดไป
            </span>
            <ArrowRight
              className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-2"
              style={{ color: darkAccent }}
            />
            <span
              aria-label={nextStock.ticker}
              className="font-display text-4xl leading-none font-black tracking-tight uppercase sm:text-5xl lg:text-6xl"
              style={
                nextStock.ticker === 'GOOGL' ? undefined : { color: darkAccent }
              }
            >
              {nextStock.ticker === 'GOOGL'
                ? nextStock.ticker.split('').map((char, idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      style={{ color: GOOGLE_TICKER_COLORS[idx] ?? '#4285F4' }}
                    >
                      {char}
                    </span>
                  ))
                : nextStock.ticker}
            </span>
          </div>

          <p className="mt-3 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
            {nextStock.name} — {nextStock.thaiSubtitle}
          </p>
        </div>

        {/* Right Floating Sculpted 3D Logo */}
        <div className="relative z-10 hidden h-28 w-28 shrink-0 items-center justify-center sm:flex lg:h-36 lg:w-36">
          <img
            src={LOGO_3D_MAP[nextStock.ticker]}
            alt={nextStock.name}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-108"
          />
        </div>
      </button>

      {/* Subtle Bottom Educational Colophon */}
      <p className="mt-6 text-center text-[11px] text-neutral-400">
        MAG 7 THAI Editorial Monograph · ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน
      </p>
    </motion.footer>
  );
}
