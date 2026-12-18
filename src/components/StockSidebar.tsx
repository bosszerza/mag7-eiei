import { Calendar, Target, Activity, Sparkles } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface StockSidebarProps {
  stock: StockProfile;
}

export function StockSidebar({ stock }: StockSidebarProps) {
  const { events, analystConsensus, marketData, price, brandColor } = stock;

  const week52Range = marketData.week52High - marketData.week52Low;
  const pricePositionPct = Math.min(
    100,
    Math.max(0, ((price - marketData.week52Low) / (week52Range || 1)) * 100)
  );

  const isUpsidePositive = analystConsensus.upsidePercent >= 0;

  return (
    <aside className="flex flex-col gap-6">
      {/* Widget 1: Upcoming Events & Catalysts */}
      <section className="card-editorial overflow-hidden rounded-3xl">
        {/* Dark Keynote Event Banner */}
        <div className="relative h-32 w-full overflow-hidden bg-slate-950">
          <img
            src="/images/editorial/keynote-banner.jpg"
            alt="Upcoming Tech Events & Earnings"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                <Calendar className="h-3 w-3" />
                Upcoming Catalysts
              </span>
              <h2 className="mt-1 font-display text-base font-bold text-white">
                อีเวนต์ &amp; ตัวเร่งสำคัญ
              </h2>
            </div>
            <span className="rounded-lg bg-white/15 px-2 py-1 font-display text-xs font-bold text-white backdrop-blur-md">
              {stock.ticker}
            </span>
          </div>
        </div>

        {/* Chronological Event List */}
        <div className="flex flex-col divide-y divide-slate-100 p-5">
          {events.map((ev) => (
            <div key={ev.id} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
              <div
                className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border text-center ${
                  ev.isCritical
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <span className="tabular-nums-financial font-display text-sm leading-none font-extrabold">
                  {ev.dayShort}
                </span>
                <span className="mt-0.5 text-[10px] font-semibold">
                  {ev.monthShort}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ev.isCritical && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Sparkles className="h-2.5 w-2.5" />
                      สำคัญมาก
                    </span>
                  )}
                  <span className="text-[11px] font-medium text-slate-400">
                    {ev.category}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-xs leading-snug font-bold text-slate-900 sm:text-[13px]">
                  {ev.title}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {ev.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Widget 2: Analyst Consensus */}
      <section className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: stock.brandColorSoft, color: brandColor }}
            >
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                ความเห็นนักวิเคราะห์
              </h2>
              <p className="text-[11px] text-slate-400">
                Analyst Consensus ({analystConsensus.totalAnalysts} ราย)
              </p>
            </div>
          </div>
        </div>

        {/* Target Price Highlight */}
        <div className="mt-4 flex items-end justify-between rounded-2xl border border-slate-100 bg-slate-50/75 p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              ราคาเป้าหมายเฉลี่ย (Target Price)
            </p>
            <p className="tabular-nums-financial mt-0.5 font-display text-2xl font-extrabold text-slate-900">
              ${analystConsensus.avgTargetPrice.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`tabular-nums-financial inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                isUpsidePositive
                  ? 'bg-emerald-100/80 text-emerald-700'
                  : 'bg-amber-100/80 text-amber-800'
              }`}
            >
              {isUpsidePositive ? '+' : ''}
              {analystConsensus.upsidePercent.toFixed(1)}%{' '}
              {isUpsidePositive ? 'Upside' : 'Downside'}
            </span>
            <p className="tabular-nums-financial mt-1 text-[10px] text-slate-400">
              กรอบ ${analystConsensus.lowTarget} – ${analystConsensus.highTarget}
            </p>
          </div>
        </div>

        {/* Buy / Hold / Sell Segmented Bar */}
        <div className="mt-4">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${analystConsensus.buy}%` }}
            />
            <div
              className="h-full bg-amber-400 transition-all duration-500"
              style={{ width: `${analystConsensus.hold}%` }}
            />
            <div
              className="h-full bg-rose-400 transition-all duration-500"
              style={{ width: `${analystConsensus.sell}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50/70 py-2">
              <p className="text-[10px] font-medium text-emerald-700">Buy</p>
              <p className="tabular-nums-financial font-display text-sm font-bold text-emerald-800">
                {analystConsensus.buy}%
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 py-2">
              <p className="text-[10px] font-medium text-amber-700">Hold</p>
              <p className="tabular-nums-financial font-display text-sm font-bold text-amber-800">
                {analystConsensus.hold}%
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/70 py-2">
              <p className="text-[10px] font-medium text-rose-700">Sell</p>
              <p className="tabular-nums-financial font-display text-sm font-bold text-rose-800">
                {analystConsensus.sell}%
              </p>
            </div>
          </div>

          <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
            * รวบรวมสถิติความเห็นจากสถาบันวิเคราะห์วอลล์สตรีทเพื่อการศึกษาข้อมูลตลาด ไม่ใช่การชี้นำการซื้อขาย
          </p>
        </div>
      </section>

      {/* Widget 3: Today's Market Data */}
      <section className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: stock.brandColorSoft, color: brandColor }}
          >
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              ข้อมูลการซื้อขายวันนี้
            </h2>
            <p className="text-[11px] text-slate-400">Market Data Snapshot</p>
          </div>
        </div>

        {/* 52-Week Range Bar */}
        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>52-Week Range</span>
            <span className="tabular-nums-financial font-semibold text-slate-700">
              ปัจจุบัน ${price.toFixed(2)}
            </span>
          </div>

          <div className="relative mt-3 h-2 w-full rounded-full bg-slate-200">
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `${pricePositionPct}%`,
                backgroundColor: brandColor,
              }}
            />
            <span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
              style={{
                left: `${pricePositionPct}%`,
                backgroundColor: brandColor,
              }}
            />
          </div>

          <div className="tabular-nums-financial mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span>${marketData.week52Low.toFixed(2)}</span>
            <span>${marketData.week52High.toFixed(2)}</span>
          </div>
        </div>

        {/* Key Trading Metrics */}
        <dl className="mt-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">กรอบราคาวันนี้ (Day Range)</dt>
            <dd className="tabular-nums-financial font-semibold text-slate-900">
              ${marketData.dayLow.toFixed(2)} – ${marketData.dayHigh.toFixed(2)}
            </dd>
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">ปริมาณซื้อขาย (Volume)</dt>
            <dd className="tabular-nums-financial font-semibold text-slate-900">
              {marketData.volume}
            </dd>
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">ปริมาณเฉลี่ย (Avg. Volume)</dt>
            <dd className="tabular-nums-financial font-semibold text-slate-700">
              {marketData.avgVolume}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500">ค่าความผันผวน (Beta 5Y)</dt>
            <dd className="tabular-nums-financial font-semibold text-slate-900">
              {marketData.beta.toFixed(2)}x
            </dd>
          </div>
        </dl>
      </section>
    </aside>
  );
}
