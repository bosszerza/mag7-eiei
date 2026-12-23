import { useState } from 'react';
import { Layers } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface AiNewsListProps {
  stock: StockProfile;
}

export function AiNewsList({ stock }: AiNewsListProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="ai-news" className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200/75 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-950">
            ข่าว AI ล่าสุด
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            สรุปผลกระทบต่อกลุ่มธุรกิจหลักของ {stock.shortName}
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          {stock.aiNews.length} ข่าวสำคัญ
        </span>
      </div>

      <div className="mt-2 divide-y divide-slate-200/70">
        {stock.aiNews.map((item) => {
          const isBullish = item.sentiment === 'bullish';
          const isExpanded = Boolean(expandedIds[item.id]);

          return (
            <article
              key={item.id}
              className="group flex items-start gap-4 py-5 first:pt-4 last:pb-0"
            >
              {/* Clean Editorial Thumbnail */}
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
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                      isBullish
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isBullish ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {isBullish ? 'เชิงบวก' : 'เฝ้าระวัง'}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <Layers className="h-3 w-3" />
                    {item.affectedSegment}
                  </span>

                  <span className="text-[11px] text-slate-300">·</span>
                  <span className="text-[11px] text-slate-400">{item.date}</span>
                </div>

                <h3 className="font-display mt-1.5 text-sm leading-snug font-bold text-slate-900 sm:text-[15px]">
                  {item.title}
                </h3>

                <p
                  className={`mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-[13px] ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {item.aiSummary}
                </p>

                <button
                  type="button"
                  onClick={() => toggleExpand(item.id)}
                  className="mt-1.5 cursor-pointer text-[11.5px] font-medium text-slate-400 transition-colors hover:text-slate-900"
                >
                  {isExpanded ? 'ย่อลง' : 'อ่านต่อ'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
