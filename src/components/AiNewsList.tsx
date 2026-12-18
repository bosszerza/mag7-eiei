import { Sparkles, TrendingUp, AlertTriangle, Layers } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface AiNewsListProps {
  stock: StockProfile;
}

export function AiNewsList({ stock }: AiNewsListProps) {
  return (
    <section
      id="ai-news"
      className="card-editorial scroll-mt-24 rounded-3xl p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-2xl"
            style={{ backgroundColor: stock.brandColorSoft, color: stock.brandColor }}
          >
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              ข่าวสารล่าสุด &amp; AI ย่อยผลกระทบ
            </h2>
            <p className="text-xs text-slate-500">
              วิเคราะห์เชิงข้อเท็จจริงและเชื่อมโยงกับสัดส่วนรายได้หลักของ {stock.ticker}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600">
          <Sparkles className="h-3 w-3 text-amber-500" />
          AI Educational Digest
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        {stock.aiNews.map((item) => {
          const isBullish = item.sentiment === 'bullish';
          return (
            <article
              key={item.id}
              className="group flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:border-slate-300 hover:shadow-md sm:flex-row"
            >
              {/* Square Editorial Thumbnail */}
              <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-32 sm:w-32">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  {/* Meta & Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isBullish
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
                      }`}
                    >
                      {isBullish ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {isBullish ? 'เชิงบวก (Bullish)' : 'ระวัง (Caution)'}
                    </span>

                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${stock.brandColor}14`,
                        color: stock.brandColor === '#555555' ? '#334155' : stock.brandColor,
                      }}
                    >
                      <Layers className="h-3 w-3" />
                      กระทบกลุ่มรายได้: {item.affectedSegment}
                    </span>

                    <span className="ml-auto text-[11px] text-slate-400">
                      {item.date}
                    </span>
                  </div>

                  {/* Thai Headline */}
                  <h3 className="mt-2 font-display text-[15px] leading-snug font-bold text-slate-900">
                    {item.title}
                  </h3>

                  {/* AI 1-2 line Summary */}
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                    {item.aiSummary}
                  </p>
                </div>

                {/* Key Takeaway + Source */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                  <span className="font-medium text-slate-700">
                    <strong className="text-slate-900">ประเด็นติดตาม:</strong> {item.keyTakeaway}
                  </span>
                  <span className="text-slate-400">ที่มา: {item.source}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
