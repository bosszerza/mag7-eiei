import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface FinancialMetricsProps {
  stock: StockProfile;
}

export function FinancialMetrics({ stock }: FinancialMetricsProps) {
  const { financials, brandColor, brandColorSoft } = stock;

  const kpiCards = [
    {
      id: 'revenue',
      title: 'รายได้รวม (Revenue)',
      value: financials.totalRevenue,
      delta: financials.totalRevenueYoY,
      dataKey: 'revenue' as const,
      unitPrefix: '$',
      unitSuffix: 'B',
      chartType: 'bar' as const,
      color: brandColor,
    },
    {
      id: 'netIncome',
      title: 'กำไรสุทธิ (Net Income)',
      value: financials.netIncome,
      delta: financials.netIncomeYoY,
      dataKey: 'netIncome' as const,
      unitPrefix: '$',
      unitSuffix: 'B',
      chartType: 'bar' as const,
      color: '#0F172A',
    },
    {
      id: 'margin',
      title: financials.grossMarginLabel,
      value: financials.grossMargin,
      delta: financials.grossMarginDelta,
      dataKey: 'grossMargin' as const,
      unitPrefix: '',
      unitSuffix: '%',
      chartType: 'area' as const,
      color: '#10B981',
    },
    {
      id: 'eps',
      title: 'กำไรต่อหุ้น (EPS)',
      value: financials.eps,
      delta: financials.epsYoY,
      dataKey: 'eps' as const,
      unitPrefix: '$',
      unitSuffix: '',
      chartType: 'bar' as const,
      color: '#3B82F6',
    },
  ];

  return (
    <section
      id="financial-metrics"
      className="card-editorial scroll-mt-24 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: brandColorSoft, color: brandColor }}
          >
            <BarChart3 className="h-4 w-4" />
          </span>
          <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
            งบการเงินย่อ (Key Financial Metrics - 4 ไตรมาสล่าสุด)
          </h2>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
          {financials.latestPeriod}
        </span>
      </div>

      {/* 4 KPI Cards in 1 Horizontal Row on Desktop */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const isPositive = card.delta.startsWith('+');
          return (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition-colors hover:border-slate-300/90 hover:bg-white"
            >
              <div>
                <p className="truncate text-[11px] font-medium text-slate-500">
                  {card.title}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-1.5">
                  <p className="tabular-nums-financial font-display text-xl font-extrabold text-slate-900">
                    {card.value}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isPositive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {card.delta}
                  </span>
                </div>
              </div>

              {/* Mini 4-Quarter Chart */}
              <div className="mt-3 h-[76px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {card.chartType === 'bar' ? (
                    <BarChart
                      data={financials.quarters}
                      margin={{ top: 4, right: 2, left: 2, bottom: 0 }}
                    >
                      <XAxis
                        dataKey="quarter"
                        interval={0}
                        tickFormatter={(val: string) => val.split(' ')[0]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 9, fill: '#94A3B8' }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(148, 163, 184, 0.12)', radius: 6 }}
                        formatter={(val: number) => [
                          `${card.unitPrefix}${val.toFixed(card.id === 'eps' ? 2 : 1)}${card.unitSuffix}`,
                          card.title,
                        ]}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 8px 20px -6px rgba(15,23,42,0.12)',
                          fontSize: '11px',
                          padding: '5px 9px',
                        }}
                      />
                      <Bar
                        dataKey={card.dataKey}
                        fill={card.color}
                        radius={[5, 5, 2, 2]}
                        barSize={18}
                      />
                    </BarChart>
                  ) : (
                    <AreaChart
                      data={financials.quarters}
                      margin={{ top: 6, right: 12, left: 12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id={`grad-${stock.ticker}-${card.id}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="5%" stopColor={card.color} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={card.color} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="quarter"
                        interval={0}
                        tickFormatter={(val: string) => val.split(' ')[0]}
                        padding={{ left: 6, right: 6 }}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 9, fill: '#94A3B8' }}
                      />
                      <Tooltip
                        formatter={(val: number) => [`${val.toFixed(1)}%`, card.title]}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 8px 20px -6px rgba(15,23,42,0.12)',
                          fontSize: '11px',
                          padding: '5px 9px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={card.dataKey}
                        stroke={card.color}
                        strokeWidth={2}
                        fill={`url(#grad-${stock.ticker}-${card.id})`}
                        dot={{ r: 3, fill: '#ffffff', stroke: card.color, strokeWidth: 1.8 }}
                        activeDot={{ r: 4.5, fill: card.color }}
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
