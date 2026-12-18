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
    <aside className="flex flex-col gap-5">
      {/* Widget 1: Upcoming Events & Catalysts */}
      <section className="card-editorial rounded-3xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: stock.brandColorSoft, color: brandColor }}
            >
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="font-display text-sm font-bold text-slate-900 sm:text-[15px]">
              กล่องอีเวนต์ &amp; ตัวเร่งสำคัญ
            </h2>
          </div>
        </div>
        <p className="mt-0.5 pl-10 text-[11px] text-slate-400">
          Upcoming Events &amp; Catalysts
        </p>

        {/* Dark Keynote Banner */}
        <div className="relative mt-3.5 h-28 w-full overflow-hidden rounded-2xl bg-slate-950">
          <img
            src="/images/editorial/keynote-banner.jpg"
            alt="Keynote & Earnings Stage"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/25 bg-white/15 px-3.5 py-2 backdrop-blur-md">
              <img
                src={stock.logoPath}
                alt={stock.ticker}
                className="h-7 w-7 rounded-lg bg-white/95 p-1 object-contain"
              />
              <div className="text-left">
                <p className="font-display text-xs font-bold text-white">
                  {stock.ticker} Catalysts
                </p>
                <p className="text-[10px] text-slate-200">{stock.shortName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chronological Event List */}
        <div className="mt-4 divide-y divide-slate-100">
          {events.map((ev) => (
            <div key={ev.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <div
                className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                  ev.isCritical
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span className="tabular-nums-financial whitespace-nowrap">
                  {ev.dayShort} {ev.monthShort}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="font-display text-xs leading-snug font-bold text-slate-900">
                    {ev.title}
                  </h3>
                  {ev.isCritical && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Sparkles className="h-2.5 w-2.5" />
                      สำคัญมาก
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  {ev.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Widget 2: Analyst Consensus */}
      <section className="card-editorial rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: stock.brandColorSoft, color: brandColor }}
          >
            <Target className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 sm:text-[15px]">
              ความเห็นนักวิเคราะห์ (Analyst Consensus)
            </h2>
            <p className="text-[11px] text-slate-400">
              จากสถาบันวิเคราะห์ {analystConsensus.totalAnalysts} ราย
            </p>
          </div>
        </div>

        {/* Top Inline Row: Buy / Hold / Sell */}
        <div className="mt-4 flex items-center justify-between text-xs font-bold">
          <span className="tabular-nums-financial text-emerald-700">
            Buy: {analystConsensus.buy}%
          </span>
          <span className="tabular-nums-financial text-slate-600">
            Hold: {analystConsensus.hold}%
          </span>
          <span className="tabular-nums-financial text-rose-600">
            Sell: {analystConsensus.sell}%
          </span>
        </div>

        {/* Horizontal Segmented Progress Bar */}
        <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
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

        {/* Bottom Row: Average Target Price */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-slate-500">Target Price เฉลี่ย:</span>
          <span className="tabular-nums-financial font-display font-bold text-slate-900">
            ${analystConsensus.avgTargetPrice.toFixed(2)}{' '}
            <span className={isUpsidePositive ? 'text-emerald-700' : 'text-amber-700'}>
              ({isUpsidePositive ? 'Upside +' : 'Downside '}
              {analystConsensus.upsidePercent.toFixed(1)}%)
            </span>
          </span>
        </div>

        <p className="mt-2.5 text-[10px] leading-relaxed text-slate-400">
          * สถิติความเห็นเพื่อการศึกษาข้อมูลตลาดเท่านั้น ไม่ใช่การชี้นำการซื้อขาย
        </p>
      </section>

      {/* Widget 3: Today's Market Data */}
      <section className="card-editorial rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: stock.brandColorSoft, color: brandColor }}
          >
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 sm:text-[15px]">
              ข้อมูลการซื้อขายวันนี้ (Market Data)
            </h2>
          </div>
        </div>

        {/* 52-Week Range Bar */}
        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/75 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">52-Week Range:</span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              ${marketData.week52Low.toFixed(2)} – ${marketData.week52High.toFixed(2)}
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
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
              style={{
                left: `${pricePositionPct}%`,
                backgroundColor: brandColor,
              }}
            />
          </div>
        </div>

        {/* Bottom Row: Volume & Beta */}
        <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <div>
            <span className="text-slate-500">Volume: </span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              {marketData.volume}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Beta: </span>
            <span className="tabular-nums-financial font-bold text-slate-900">
              {marketData.beta.toFixed(2)}
            </span>
          </div>
        </div>
      </section>
    </aside>
  );
}
