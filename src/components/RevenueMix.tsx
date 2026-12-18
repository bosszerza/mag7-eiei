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

  return (
    <section
      id="revenue-mix"
      className="card-editorial scroll-mt-24 rounded-3xl p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-2xl"
            style={{ backgroundColor: stock.brandColorSoft, color: stock.brandColor }}
          >
            <PieIcon className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              ข้อมูลพื้นฐาน &amp; สัดส่วนรายได้
            </h2>
            <p className="text-xs text-slate-500">
              Business Model &amp; Revenue Mix ({stock.financials.latestPeriod})
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
          ชี้กราฟหรือการ์ดเพื่อดูรายละเอียด
        </span>
      </div>

      {/* Business Overview Paragraph */}
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        {stock.businessSummary}
      </p>

      {/* Interactive Donut Chart + Visual Segment Cards */}
      <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Donut Chart */}
        <div className="relative flex flex-col items-center justify-center md:col-span-5">
          <div className="relative h-[240px] w-full max-w-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stock.revenueMix}
                  dataKey="share"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={98}
                  paddingAngle={2.5}
                  strokeWidth={0}
                  onMouseEnter={(_, idx) => setActiveIndex(idx)}
                >
                  {stock.revenueMix.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      opacity={activeIndex === idx ? 1 : 0.65}
                      style={{
                        cursor: 'pointer',
                        transition: 'opacity 200ms ease, transform 200ms ease',
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value}% ของรายได้รวม`, name]}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 10px 25px -8px rgba(15,23,42,0.14)',
                    fontSize: '12px',
                    padding: '8px 12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Donut Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="tabular-nums-financial font-display text-3xl font-extrabold text-slate-900">
                {activeSegment.share}%
              </span>
              <span className="mt-0.5 max-w-[115px] truncate text-[11px] font-semibold text-slate-500">
                {activeSegment.name}
              </span>
              <span className="tabular-nums-financial text-[11px] font-medium text-slate-400">
                ${activeSegment.revenueB.toFixed(1)}B
              </span>
            </div>
          </div>
        </div>

        {/* Horizontal Visual Segment Cards */}
        <div className="flex flex-col gap-3 md:col-span-7">
          {stock.revenueMix.map((seg, idx) => {
            const isSelected = idx === activeIndex;
            const isPositiveGrowth = seg.yoyGrowth.startsWith('+');
            return (
              <div
                key={seg.name}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className={`group flex cursor-pointer items-center gap-3.5 rounded-2xl border p-3 transition-all duration-200 ${
                  isSelected
                    ? 'border-slate-300 bg-slate-50/95 shadow-sm'
                    : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50'
                }`}
              >
                <SegmentVisual type={seg.visualType} color={seg.color} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate font-display text-sm font-bold text-slate-900">
                        {seg.name}
                      </span>
                      <span className="hidden truncate text-xs text-slate-400 sm:inline">
                        ({seg.thaiName})
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isPositiveGrowth
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {seg.yoyGrowth}
                      </span>
                      <span className="tabular-nums-financial font-display text-sm font-bold text-slate-900">
                        {seg.share}%
                      </span>
                    </div>
                  </div>

                  {/* Proportional Share Bar */}
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(seg.share, 3)}%`,
                        backgroundColor: seg.color,
                      }}
                    />
                  </div>

                  <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
                    {seg.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Yellow Insight Highlight Callout Box */}
      <div className="mt-6 flex gap-3.5 rounded-2xl border border-amber-200/90 bg-amber-50/75 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Lightbulb className="h-4.5 w-4.5" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-amber-950">
            {stock.revenueHighlightTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-amber-900/90 sm:text-[13px]">
            {stock.revenueHighlightBody}
          </p>
        </div>
      </div>
    </section>
  );
}
