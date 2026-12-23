import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StockProfile } from '../../types/stock';
import { getPriceHistory, type PriceRange } from '../../data/priceHistory';
import { getDisplayAccent } from './StockHeroPanel';

const RANGES: PriceRange[] = ['1M', '6M', '1Y'];

interface PriceTrendChartProps {
  stock: StockProfile;
}

export function PriceTrendChart({ stock }: PriceTrendChartProps) {
  const [range, setRange] = useState<PriceRange>('1Y');
  const accent = getDisplayAccent(stock);

  const data = useMemo(
    () => getPriceHistory(stock, range),
    [stock, range],
  );

  const [minVal, maxVal] = useMemo(() => {
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const pad = Math.max(1, (max - min) * 0.12);
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [data]);

  const gradientId = `price-trend-${stock.ticker}`;

  return (
    <section aria-label="แนวโน้มราคาหุ้น" className="border-t border-slate-200/70 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
            แนวโน้มราคาหุ้น ({stock.ticker})
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
            ข้อมูลจำลอง
          </span>
        </div>

        {/* Clean Minimal Range Selector */}
        <div className="flex items-center gap-1">
          {RANGES.map((r) => {
            const isSelected = r === range;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`tabular-nums-financial cursor-pointer px-2.5 py-1 text-xs transition-colors ${
                  isSelected
                    ? 'border-b-2 border-slate-900 font-bold text-slate-950'
                    : 'border-b-2 border-transparent font-medium text-slate-400 hover:text-slate-700'
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Clean Area Chart */}
      <div className="mt-4 h-[210px] w-full sm:h-[235px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.22} />
                <stop offset="85%" stopColor={accent} stopOpacity={0.02} />
                <stop offset="100%" stopColor={accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#E2E8F0"
              strokeOpacity={0.7}
            />
            <XAxis
              dataKey="axisLabel"
              interval={0}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#94A3B8' }}
              dy={6}
            />
            <YAxis
              orientation="right"
              domain={[minVal, maxVal]}
              axisLine={false}
              tickLine={false}
              width={54}
              tickCount={4}
              tickFormatter={(v: number) => `$${v}`}
              tick={{ fontSize: 11, fill: '#94A3B8' }}
            />
            <Tooltip
              formatter={(value: number) => [
                `$${value.toFixed(2)}`,
                stock.ticker,
              ]}
              labelFormatter={(_, payload) =>
                (payload?.[0]?.payload as { dateLabel?: string } | undefined)
                  ?.dateLabel ?? ''
              }
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.14)',
                fontSize: '12px',
                padding: '6px 10px',
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={accent}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
              activeDot={{
                r: 4.5,
                fill: accent,
                stroke: '#FFFFFF',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
