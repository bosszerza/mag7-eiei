import { motion } from 'framer-motion';
import { Globe2 } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { getDisplayAccent, hexToRgba, MOTION_EASE } from './stockTheme';

interface MarketWeightBadgeProps {
  stock: StockProfile;
}

const MAX_SP500_REFERENCE = 8.5; // Visual scale ceiling so ~2.1%–7.1% reads clearly

export function MarketWeightBadge({ stock }: MarketWeightBadgeProps) {
  const accent = getDisplayAccent(stock);
  const sp500Weight = stock.marketImpact?.sp500Weight ?? 3.5;
  const nasdaq100Weight = stock.marketImpact?.nasdaq100Weight ?? 5.0;

  // Normalize bar fill cleanly within [18%, 92%] for clear comparative visualization across all 7 stocks
  const barWidthPct = Math.min(
    94,
    Math.max(16, (sp500Weight / MAX_SP500_REFERENCE) * 100),
  );

  return (
    <div className="mt-4 rounded-xl border border-neutral-200/70 bg-[#FAFAFA] px-3.5 py-2.5">
      {/* Top Line: Market Cap & S&P 500 weight */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-neutral-600">
          <Globe2 className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
          <span className="tabular-nums-financial font-semibold text-neutral-900">
            Market Cap {stock.marketCap}
          </span>
          <span className="text-neutral-300">•</span>
          <span className="tabular-nums-financial">
            ~{sp500Weight.toFixed(1)}% ของ S&amp;P 500
          </span>
        </div>

        <span
          className="tabular-nums-financial rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{
            backgroundColor: hexToRgba(accent, 0.1),
            color: accent,
          }}
        >
          Nasdaq-100 ~{nasdaq100Weight.toFixed(1)}%
        </span>
      </div>

      {/* Smooth Animated Index Weight Progress Bar */}
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/75">
        <motion.div
          initial={false}
          animate={{
            width: `${barWidthPct}%`,
            backgroundColor: accent,
          }}
          transition={{ duration: 0.48, ease: MOTION_EASE }}
          className="h-full rounded-full"
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-400">
        <span>สัดส่วนอิทธิพลต่อตลาดหุ้นสหรัฐฯ</span>
        <span className="tabular-nums-financial font-medium text-neutral-500">
          7 นางฟ้ารวม ~33.5% ของ S&amp;P 500
        </span>
      </div>
    </div>
  );
}
