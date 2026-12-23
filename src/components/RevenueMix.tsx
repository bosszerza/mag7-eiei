import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Lightbulb } from 'lucide-react';
import type { StockProfile } from '../types/stock';
import { SegmentVisual } from './SegmentVisual';

interface RevenueMixProps {
  stock: StockProfile;
}

export function RevenueMix({ stock }: RevenueMixProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeSegment = stock.revenueMix[activeIndex] ?? stock.revenueMix[0];

  const segmentGridCols =
    stock.revenueMix.length <= 2
      ? 'grid-cols-2'
      : stock.revenueMix.length === 3
        ? 'grid-cols-2 sm:grid-cols-3'
        : stock.revenueMix.length === 4
          ? 'grid-cols-2 sm:grid-cols-4'
          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';

  return (
    <section id="revenue-mix" className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200/75 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-950">
            สัดส่วนรายได้
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{stock.sector}</p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          {stock.financials.latestPeriod}
        </span>
      </div>

      {/* Concise Business Summary */}
      <p className="mt-4 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
        {stock.businessSummary}
      </p>

      {/* Clean Horizontal Visual Row: Donut Chart (Left) + Product/Service Cards (Right) */}
      <div className="mt-6 flex flex-col items-center gap-6 md:flex-row md:items-center">
        {/* Interactive Recharts Donut Chart (148x148 — fixed dimensions skip ResizeObserver reflow) */}
        <div className="relative h-[148px] w-[148px] shrink-0">
          <PieChart width={148} height={148}>
            <Pie
              data={stock.revenueMix}
              dataKey="share"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={44}
              outerRadius={66}
              paddingAngle={2.5}
              strokeWidth={0}
              isAnimationActive={false}
              onMouseEnter={(_, idx) => setActiveIndex(idx)}
            >
              {stock.revenueMix.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                  opacity={activeIndex === idx ? 1 : 0.58}
                  style={{
                    cursor: 'pointer',
                    transition: 'opacity 200ms ease',
                  }}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string, props) => {
                const rev = (props?.payload as { revenueB?: number } | undefined)?.revenueB;
                return [
                  rev !== undefined ? `${value}% ($${rev.toFixed(1)}B)` : `${value}%`,
                  name,
                ];
              }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 25px -8px rgba(15,23,42,0.14)',
                fontSize: '12px',
                padding: '6px 10px',
              }}
            />
          </PieChart>

          {/* Center % Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="tabular-nums-financial font-display text-2xl leading-none font-extrabold text-slate-900">
              {activeSegment.share}%
            </span>
            <span className="mt-1 max-w-[78px] truncate text-[10px] font-semibold text-slate-500">
              {activeSegment.name}
            </span>
          </div>
        </div>

        {/* Right: Compact Visual Product/Service Cards */}
        <div className="min-w-0 flex-1 w-full">
          <div className={`grid gap-2.5 ${segmentGridCols}`}>
            {stock.revenueMix.map((seg, idx) => {
              const isSelected = idx === activeIndex;
              const isPositiveGrowth = seg.yoyGrowth.startsWith('+');
              return (
                <button
                  key={seg.name}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex cursor-pointer flex-col items-center rounded-2xl border p-2.5 text-center transition-all duration-200 ${
                    isSelected
                      ? 'border-slate-300 bg-slate-50/95 shadow-sm ring-1 ring-slate-200/80'
                      : 'border-slate-200/75 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <SegmentVisual type={seg.visualType} color={seg.color} />

                  <span className="mt-2 line-clamp-1 w-full font-display text-xs font-bold text-slate-900">
                    {seg.name}
                  </span>

                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <span className="tabular-nums-financial font-display text-sm font-extrabold text-slate-900">
                      {seg.share}%
                    </span>
                    <span
                      className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        isPositiveGrowth
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {seg.yoyGrowth}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Segment 1-Line Detail */}
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-slate-50/90 px-3 py-1.5 text-xs text-slate-600">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: activeSegment.color }}
            />
            <span className="font-semibold text-slate-800">{activeSegment.thaiName}:</span>
            <span className="truncate">{activeSegment.description}</span>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Insight Strip */}
      <div className="mt-6 flex items-start gap-2.5 border-t border-slate-200/75 pt-5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p>
          <strong className="font-semibold text-slate-900">{stock.revenueHighlightTitle}</strong>
          {' — '}
          <span>{stock.revenueHighlightBody}</span>
        </p>
      </div>
    </section>
  );
}
