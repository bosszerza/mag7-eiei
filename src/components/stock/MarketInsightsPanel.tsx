import type { StockProfile } from '../../types/stock';
import { getDisplayAccent } from './StockHeroPanel';

interface MarketInsightsPanelProps {
  stock: StockProfile;
}

/**
 * Flat, hairline-styled Analyst Consensus + 52-Week Market Data
 * shown neatly inside the Financials ("งบการเงิน") section.
 */
export function MarketInsightsPanel({ stock }: MarketInsightsPanelProps) {
  const { analystConsensus, marketData, price } = stock;
  const accent = getDisplayAccent(stock);

  const week52Range = marketData.week52High - marketData.week52Low;
  const pricePositionPct = Math.min(
    100,
    Math.max(0, ((price - marketData.week52Low) / (week52Range || 1)) * 100),
  );
  const isUpsidePositive = analystConsensus.upsidePercent >= 0;

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 border-t border-slate-200/75 pt-7 md:grid-cols-2">
      {/* Analyst Consensus */}
      <section aria-label="ความเห็นนักวิเคราะห์">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-slate-900">
            ความเห็นนักวิเคราะห์
          </h3>
          <span className="text-xs text-slate-400">
            {analystConsensus.totalAnalysts} สถาบัน
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs font-semibold">
          <span className="tabular-nums-financial text-emerald-700">
            Buy {analystConsensus.buy}%
          </span>
          <span className="tabular-nums-financial text-slate-500">
            Hold {analystConsensus.hold}%
          </span>
          <span className="tabular-nums-financial text-rose-600">
            Sell {analystConsensus.sell}%
          </span>
        </div>

        <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-emerald-500"
            style={{ width: `${analystConsensus.buy}%` }}
          />
          <div
            className="h-full bg-amber-400"
            style={{ width: `${analystConsensus.hold}%` }}
          />
          <div
            className="h-full bg-rose-400"
            style={{ width: `${analystConsensus.sell}%` }}
          />
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">ราคาเป้าหมายเฉลี่ย</span>
          <span className="tabular-nums-financial font-display font-bold text-slate-900">
            ${analystConsensus.avgTargetPrice.toFixed(2)}{' '}
            <span
              className={
                isUpsidePositive ? 'text-emerald-700' : 'text-amber-700'
              }
            >
              ({isUpsidePositive ? '+' : ''}
              {analystConsensus.upsidePercent.toFixed(1)}%)
            </span>
          </span>
        </div>
      </section>

      {/* 52-Week Range & Market Stats */}
      <section aria-label="ช่วงราคาและข้อมูลการซื้อขาย">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-slate-900">
            ช่วงราคา 52 สัปดาห์
          </h3>
          <span className="tabular-nums-financial text-xs font-semibold text-slate-700">
            ${marketData.week52Low.toFixed(2)} – ${marketData.week52High.toFixed(2)}
          </span>
        </div>

        <div className="relative mt-6 h-2 w-full rounded-full bg-slate-100">
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${pricePositionPct}%`, backgroundColor: accent }}
          />
          <span
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
            style={{ left: `${pricePositionPct}%`, backgroundColor: accent }}
          />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-xs">
          <div>
            <span className="block text-[11px] text-slate-400">Volume</span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              {marketData.volume}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-400">Beta</span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              {marketData.beta.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-400">Dividend</span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              {stock.dividendYield}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
