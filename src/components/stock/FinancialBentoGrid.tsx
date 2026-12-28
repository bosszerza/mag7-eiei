import { motion } from 'framer-motion';
import type { StockProfile } from '../../types/stock';
import { RollingMetricText, RollingNumber } from './RollingNumber';
import {
  getDisplayAccent,
  hexToRgba,
  MOTION_EASE,
} from './stockTheme';

interface FinancialBentoGridProps {
  stock: StockProfile;
}

/**
 * Chapter 4 — Swiss Typographic Financials (`#financials`)
 * Replaces boxed dashboard cards with architectural hairline typography,
 * sculptural 4-quarter bars, and refined market consensus gauges.
 */
export function FinancialBentoGrid({ stock }: FinancialBentoGridProps) {
  const { financials, analystConsensus, marketData, price } = stock;
  const accent = getDisplayAccent(stock);

  const week52Range = marketData.week52High - marketData.week52Low;
  const pricePositionPct = Math.min(
    100,
    Math.max(0, ((price - marketData.week52Low) / (week52Range || 1)) * 100),
  );
  const isUpsidePositive = analystConsensus.upsidePercent >= 0;

  const maxQuarterRevenue = Math.max(
    ...financials.quarters.map((q) => q.revenue),
    1,
  );

  const monumentalMetrics = [
    {
      id: 'marketCap',
      label: 'Market Capitalization',
      thaiLabel: 'มูลค่าตลาดรวม',
      raw: stock.marketCap,
      sub: `~${(stock.marketImpact?.sp500Weight ?? 3.5).toFixed(1)}% ของดัชนี S&P 500`,
      highlight: true,
    },
    {
      id: 'peRatio',
      label: 'Price / Earnings',
      thaiLabel: 'อัตราส่วน P/E',
      raw: stock.peRatio,
      sub: `อัตราเงินปันผล ${stock.dividendYield}`,
      highlight: false,
    },
    {
      id: 'revGrowth',
      label: 'Revenue Expansion',
      thaiLabel: 'การเติบโตรายได้',
      raw: financials.totalRevenueYoY,
      sub: `รายได้ไตรมาสล่าสุด ${financials.totalRevenue}`,
      highlight: false,
    },
  ];

  const quarterlyKpis = [
    {
      id: 'revenue',
      label: 'รายได้รวม (Revenue)',
      raw: financials.totalRevenue,
      delta: financials.totalRevenueYoY,
    },
    {
      id: 'netIncome',
      label: 'กำไรสุทธิ (Net Income)',
      raw: financials.netIncome,
      delta: financials.netIncomeYoY,
    },
    {
      id: 'margin',
      label: financials.grossMarginLabel,
      raw: financials.grossMargin,
      delta: financials.grossMarginDelta,
    },
    {
      id: 'eps',
      label: 'กำไรต่อหุ้น (EPS)',
      raw: financials.eps,
      delta: financials.epsYoY,
    },
  ];

  return (
    <motion.section
      id="financials"
      aria-label="สถิติการเงิน"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, ease: MOTION_EASE }}
      className="scroll-mt-24"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200/75 pb-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span>04 / FINANCIAL MONOGRAPH</span>
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            ตัวเลขการเงินและมุมมองวอลล์สตรีท
          </h2>
        </div>

        <span className="rounded-full border border-neutral-200/80 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-neutral-500">
          {financials.latestPeriod}
        </span>
      </div>

      {/* Band 1: Monumental Swiss Typographic Stat Wall (Hairline Dividers, Zero Box Clutter) */}
      <div className="mt-8 grid grid-cols-1 divide-y divide-neutral-200/80 border-b border-neutral-200/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {monumentalMetrics.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: idx * 0.07,
              ease: MOTION_EASE,
            }}
            className="py-6 first:pt-2 sm:px-7 sm:py-8 sm:first:pl-0 sm:last:pr-0"
          >
            <p className="text-[11px] font-semibold tracking-[0.12em] text-neutral-400 uppercase">
              {item.label}
            </p>
            <p
              className="font-display mt-3 text-4xl leading-none font-black tracking-tight text-neutral-950 sm:text-5xl lg:text-[52px]"
              style={item.highlight ? { color: accent } : undefined}
            >
              <RollingMetricText
                raw={item.raw}
                resetKey={`${stock.ticker}-${item.id}`}
                duration={0.55}
              />
            </p>
            <p className="mt-3 text-xs font-medium text-neutral-500">
              {item.thaiLabel} ·{' '}
              <span className="tabular-nums-financial text-neutral-400">
                {item.sub}
              </span>
            </p>
          </motion.div>
        ))}
      </div>

      {/* Band 2: Clean 4-Column Quarterly Metric Strip */}
      <div className="grid grid-cols-2 divide-y divide-neutral-200/75 border-b border-neutral-200/80 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {quarterlyKpis.map((kpi, idx) => {
          const isPositive = kpi.delta.startsWith('+');
          return (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.42,
                delay: idx * 0.05,
                ease: MOTION_EASE,
              }}
              className="py-5 pr-4 lg:px-6 lg:py-6 lg:first:pl-0 lg:last:pr-0"
            >
              <p className="text-xs font-medium text-neutral-400">{kpi.label}</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold tracking-tight text-neutral-950">
                  <RollingMetricText
                    raw={kpi.raw}
                    resetKey={`${stock.ticker}-${kpi.id}`}
                    duration={0.5}
                  />
                </span>
                <span
                  className={`tabular-nums-financial rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                    isPositive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {kpi.delta}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Band 3: Editorial Visual Infographics Duo (4-Quarter Sculpture + Wall Street Gauges) */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left (7 cols): Sculptural 4-Quarter Revenue vs Net Income Visual */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: MOTION_EASE }}
          className="rounded-[24px] border border-neutral-200/75 bg-[#FAF9F6] p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-neutral-950">
                จังหวะเติบโต 4 ไตรมาสล่าสุด
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">
                เปรียบเทียบรายได้รวมกับกำไรสุทธิรายไตรมาส (พันล้านดอลลาร์สหรัฐฯ)
              </p>
            </div>
            <div className="flex items-center gap-3.5 text-[11px] font-medium text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>รายได้รวม</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-neutral-900" />
                <span>กำไรสุทธิ</span>
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-4 gap-3 sm:gap-6">
            {financials.quarters.map((q, idx) => {
              const revHeightPct = Math.max(
                18,
                Math.round((q.revenue / maxQuarterRevenue) * 100),
              );
              const netHeightPct = Math.max(
                10,
                Math.round((q.netIncome / maxQuarterRevenue) * 100),
              );
              const isLatest = idx === financials.quarters.length - 1;

              return (
                <div key={q.quarter} className="flex flex-col items-center">
                  <div className="flex h-36 w-full items-end justify-center gap-2">
                    <div className="flex h-full w-5 flex-col justify-end sm:w-6">
                      <motion.div
                        initial={{ height: '0%' }}
                        whileInView={{ height: `${revHeightPct}%` }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.07,
                          ease: MOTION_EASE,
                        }}
                        title={`รายได้ ${q.quarter}: $${q.revenue.toFixed(1)}B`}
                        className="w-full rounded-t-lg"
                        style={{
                          backgroundColor: isLatest
                            ? accent
                            : hexToRgba(accent, 0.42),
                        }}
                      />
                    </div>
                    <div className="flex h-full w-5 flex-col justify-end sm:w-6">
                      <motion.div
                        initial={{ height: '0%' }}
                        whileInView={{ height: `${netHeightPct}%` }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.07 + 0.05,
                          ease: MOTION_EASE,
                        }}
                        title={`กำไรสุทธิ ${q.quarter}: $${q.netIncome.toFixed(1)}B`}
                        className={`w-full rounded-t-lg ${
                          isLatest ? 'bg-neutral-950' : 'bg-neutral-400/75'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 text-center">
                    <p className="tabular-nums-financial text-xs font-bold text-neutral-900">
                      ${q.revenue.toFixed(1)}B
                    </p>
                    <p className="tabular-nums-financial text-[10.5px] text-neutral-400">
                      {q.quarter}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right (5 cols): Analyst Consensus & 52-Week Hairline Gauges */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, delay: 0.06, ease: MOTION_EASE }}
          className="flex flex-col justify-between divide-y divide-neutral-200/80 lg:col-span-5"
        >
          {/* Analyst Consensus Gauge */}
          <div className="pb-7">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-neutral-950">
                มุมมองนักวิเคราะห์
              </h3>
              <span className="tabular-nums-financial text-xs text-neutral-400">
                {analystConsensus.totalAnalysts} สถาบันชั้นนำ
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-semibold">
              <span className="tabular-nums-financial text-emerald-700">
                Buy {analystConsensus.buy}%
              </span>
              <span className="tabular-nums-financial text-neutral-500">
                Hold {analystConsensus.hold}%
              </span>
              <span className="tabular-nums-financial text-rose-600">
                Sell {analystConsensus.sell}%
              </span>
            </div>

            <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <motion.div
                initial={{ width: '0%' }}
                whileInView={{ width: `${analystConsensus.buy}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: MOTION_EASE }}
                className="h-full bg-emerald-500"
              />
              <motion.div
                initial={{ width: '0%' }}
                whileInView={{ width: `${analystConsensus.hold}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.06, ease: MOTION_EASE }}
                className="h-full bg-amber-400"
              />
              <motion.div
                initial={{ width: '0%' }}
                whileInView={{ width: `${analystConsensus.sell}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.12, ease: MOTION_EASE }}
                className="h-full bg-rose-400"
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between text-sm">
              <span className="text-xs text-neutral-500">ราคาเป้าหมายเฉลี่ย</span>
              <span className="font-display font-bold text-neutral-950">
                <RollingNumber
                  value={analystConsensus.avgTargetPrice}
                  from={analystConsensus.avgTargetPrice * 0.85}
                  decimals={2}
                  prefix="$"
                  resetKey={`${stock.ticker}-target`}
                />{' '}
                <span
                  className={`tabular-nums-financial text-xs ${
                    isUpsidePositive ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  ({isUpsidePositive ? '+' : ''}
                  {analystConsensus.upsidePercent.toFixed(1)}%)
                </span>
              </span>
            </div>
          </div>

          {/* 52-Week Range & Trading Vitality */}
          <div className="pt-7">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-neutral-950">
                ช่วงราคา 52 สัปดาห์
              </h3>
              <span className="tabular-nums-financial text-xs font-semibold text-neutral-700">
                ${marketData.week52Low.toFixed(2)} – $
                {marketData.week52High.toFixed(2)}
              </span>
            </div>

            <div className="relative mt-6 h-2 w-full rounded-full bg-neutral-100">
              <motion.div
                initial={{ width: '0%' }}
                whileInView={{ width: `${pricePositionPct}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: MOTION_EASE }}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <motion.span
                initial={{ left: '0%' }}
                whileInView={{ left: `${pricePositionPct}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: MOTION_EASE }}
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: accent }}
              />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 text-xs">
              <div>
                <span className="block text-[11px] text-neutral-400">
                  Volume
                </span>
                <span className="tabular-nums-financial font-display mt-0.5 block text-sm font-bold text-neutral-950">
                  {marketData.volume}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-neutral-400">Beta</span>
                <span className="font-display mt-0.5 block text-sm font-bold text-neutral-950">
                  <RollingNumber
                    value={marketData.beta}
                    from={0}
                    decimals={2}
                    resetKey={`${stock.ticker}-beta`}
                  />
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-neutral-400">
                  Dividend
                </span>
                <span className="tabular-nums-financial font-display mt-0.5 block text-sm font-bold text-neutral-950">
                  {stock.dividendYield}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
