import { Sparkles, Layers } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface AiNewsListProps {
  stock: StockProfile;
}

export function AiNewsList({ stock }: AiNewsListProps) {
  return (
    <section
      id="ai-news"
      className="card-editorial scroll-mt-24 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: stock.brandColorSoft, color: stock.brandColor }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
            ข่าวสารล่าสุด &amp; AI ย่อยผลกระทบ (เชื่อมโยงสัดส่วนรายได้)
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
          <Sparkles className="h-3 w-3 text-amber-500" />
          AI Educational Digest
        </span>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {stock.aiNews.map((item) => {
          const isBullish = item.sentiment === 'bullish';
          return (
            <article
              key={item.id}
              className="group flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-0 sm:gap-4"
            >
              {/* Square Editorial Thumbnail */}
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-[72px] sm:w-[72px]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* Right Content */}
              <div className="min-w-0 flex-1">
                {/* Top Line: Bold Thai Headline + Inline Sentiment & Affected Segment Badges */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="font-display text-sm leading-snug font-bold text-slate-900 sm:text-[15px]">
                    {item.title}
                  </h3>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isBullish
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isBullish ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {isBullish ? 'เชิงบวก (Bullish)' : 'ระวัง (Caution)'}
                  </span>

                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: `${stock.brandColor}14`,
                      color: stock.brandColor === '#555555' ? '#334155' : stock.brandColor,
                    }}
                  >
                    <Layers className="h-3 w-3" />
                    กระทบกลุ่มรายได้: {item.affectedSegment}
                  </span>
                </div>

                {/* Second Line: Factual AI Summary */}
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  <span className="font-semibold text-slate-800">AI Summary: </span>
                  {item.aiSummary}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
