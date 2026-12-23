import type { StockProfile } from '../../types/stock';
import { CountUp } from '../ui/CountUp';

interface KeyStatsRowProps {
  stock: StockProfile;
}

function parseStatValue(raw: string): {
  prefix: string;
  num: number;
  decimals: number;
  suffix: string;
} | null {
  const match = raw.trim().match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  return { prefix, num: parseFloat(numStr), decimals, suffix };
}

export function KeyStatsRow({ stock }: KeyStatsRowProps) {
  const stats = [
    { label: 'Market Cap', value: stock.marketCap },
    { label: 'P/E Ratio', value: stock.peRatio },
    { label: 'Revenue Growth', value: stock.financials.totalRevenueYoY },
  ];

  return (
    <section aria-label="สถิติการเงินสำคัญ" className="border-t border-slate-200/70 py-6">
      <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
        สถิติการเงินสำคัญ
      </h2>
      <div className="mt-4 grid grid-cols-3 gap-4 sm:gap-8">
        {stats.map((item) => {
          const parsed = parseStatValue(item.value);
          return (
            <div key={item.label}>
              <p className="text-xs font-medium text-slate-400">{item.label}</p>
              <p className="tabular-nums-financial font-display mt-1 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
                {parsed ? (
                  <CountUp
                    key={`${stock.ticker}-${item.label}`}
                    from={0}
                    to={parsed.num}
                    duration={0.6}
                    decimals={parsed.decimals}
                    prefix={parsed.prefix}
                    suffix={parsed.suffix}
                  />
                ) : (
                  item.value
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
