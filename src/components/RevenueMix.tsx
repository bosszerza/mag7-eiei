import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Lightbulb, PieChart as PieIcon } from 'lucide-react';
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
    <section
      id="revenue-mix"
      className="card-editorial scroll-mt-24 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: stock.brandColorSoft, color: stock.brandColor }}
          >
            <PieIcon className="h-4 w-4" />
          </span>
          <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
            ข้อมูลพื้นฐาน &amp; สัดส่วนรายได้ (Business Model &amp; Revenue Mix)
          </h2>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
          {stock.financials.latestPeriod}
        </span>
      </div>

      {/* Concise 1-2 line Business Summary */}
      <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
        {stock.businessSummary}
      </p>

      {/* Clean Horizontal Visual Row: Donut Chart (Left) + Product/Service Cards (Right) */}
      <div className="mt-4 flex flex-col items-center gap-5 md:flex-row md:items-center">
        {/* Interactive Recharts Donut Chart (148x148) */}
        <div className="relative h-[148px] w-[148px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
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
          </ResponsiveContainer>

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

      {/* Bottom Pale-Yellow Insight Callout Bar */}
      <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-2.5 text-xs leading-relaxed text-amber-950 sm:text-[13px]">
        <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong className="font-bold">{stock.revenueHighlightTitle}</strong>
          {' — '}
          <span className="text-amber-900/90">{stock.revenueHighlightBody}</span>
        </p>
      </div>
    </section>
  );
}
