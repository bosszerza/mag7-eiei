import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Activity, Newspaper, RefreshCw, Sparkles } from 'lucide-react';
import { DAILY_OVERVIEW_SUMMARY } from '../../data/stocks';
import type { MarketPulseTone, StockProfile } from '../../types/stock';
import type { StockNewsResult } from '../../hooks/useStockNews';
import { getDisplayAccent, hexToRgba, MOTION_EASE } from './stockTheme';

interface AiBriefCurtainProps {
  stock: StockProfile;
  news: StockNewsResult;
}

function getSentimentStyle(tone: MarketPulseTone): {
  pillClass: string;
  dotClass: string;
} {
  if (tone === 'positive') {
    return {
      pillClass: 'border-emerald-200/80 bg-emerald-50/75 text-emerald-700',
      dotClass: 'bg-emerald-500',
    };
  }
  if (tone === 'pressure') {
    return {
      pillClass: 'border-rose-200/80 bg-rose-50/75 text-rose-700',
      dotClass: 'bg-rose-500',
    };
  }
  return {
    pillClass: 'border-amber-200/80 bg-amber-50/75 text-amber-800',
    dotClass: 'bg-amber-500',
  };
}

function formatThaiUpdatedDate(iso: string | null): string {
  if (!iso) return DAILY_OVERVIEW_SUMMARY.dateLabel;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return DAILY_OVERVIEW_SUMMARY.dateLabel;
  const months = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  return `อัปเดต ${parsed.getDate()} ${months[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

/**
 * Section 2 — AI Editorial Brief Curtain (`#brief`)
 * Pure white exhibition catalog sheet that glides smoothly over the sticky Hero
 * with a soft upward drop shadow and ultra-concise 5-second Thai AI daily summary.
 */
export const AiBriefCurtain = forwardRef<HTMLElement, AiBriefCurtainProps>(
  function AiBriefCurtain({ stock, news }, ref) {
    const accent = getDisplayAccent(stock);
    const isLiveNews = news.source !== 'fallback';

    const pulseTone: MarketPulseTone =
      news.aiPulse?.sentimentTone ??
      stock.marketImpact?.sentimentTone ??
      (stock.dailySentiment === 'positive' ? 'positive' : 'caution');

    const pulseLabel =
      news.aiPulse?.sentimentLabel ??
      stock.marketImpact?.sentimentLabel ??
      stock.dailyStatusLabel;

    const pulseSummary =
      news.aiPulse?.pulseSummary ??
      stock.marketImpact?.pulseSummary ??
      stock.aiNews[0]?.aiSummary ??
      stock.businessSummary;

    const impactTags =
      (news.aiPulse?.impactTags && news.aiPulse.impactTags.length > 0
        ? news.aiPulse.impactTags
        : stock.marketImpact?.impactTags) ?? [
        `น้ำหนัก S&P 500 ~${(stock.marketImpact?.sp500Weight ?? 3.5).toFixed(1)}%`,
        stock.sector,
      ];

    const sentimentStyle = getSentimentStyle(pulseTone);
    const dateLabel = formatThaiUpdatedDate(news.updatedAt);

    const providerLabel = (() => {
      if (!isLiveNews) return 'สรุปบรรณาธิการ';
      const p =
        news.source === 'massive'
          ? 'Massive'
          : news.source === 'hybrid'
            ? 'Massive + Finnhub'
            : 'Finnhub';
      return news.translatedByAi ? `${p} + Gemini AI` : `${p} Live`;
    })();

    return (
      <section
        ref={ref}
        id="brief"
        aria-label="สรุปข่าว AI ประจำวัน"
        className="relative z-20 scroll-mt-[69px] border-t border-neutral-200/80 bg-white shadow-[0_-20px_50px_rgba(0,0,0,0.04)]"
      >
        <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          {/* Top Curatorial Meta Bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: MOTION_EASE }}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/80 pb-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>01 / AI DAILY BRIEF</span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${sentimentStyle.pillClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${sentimentStyle.dotClass}`}
                />
                <span>{pulseLabel}</span>
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-neutral-400">
              <span className="tabular-nums-financial">{dateLabel}</span>
              <span className="text-neutral-200">|</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-500">
                {isLiveNews ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                ) : (
                  <Newspaper className="h-3 w-3 text-neutral-400" />
                )}
                <span>{providerLabel}</span>
              </span>
              <button
                type="button"
                onClick={news.refresh}
                disabled={news.isLoading}
                aria-label="รีเฟรชสรุปข่าว AI"
                title="รีเฟรชข่าวล่าสุด"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-[#F7F7F6] text-neutral-500 transition-colors hover:border-neutral-300 hover:bg-white hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RefreshCw
                  className={`h-3 w-3 ${news.isLoading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </motion.div>

          {/* Editorial 5-Second Summary Statement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.06, ease: MOTION_EASE }}
            className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
          >
            {/* Left Micro-Curator Label */}
            <div className="lg:col-span-3">
              <div className="inline-flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200/80"
                  style={{
                    backgroundColor: hexToRgba(accent, 0.08),
                    color: accent,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span className="font-display text-sm font-bold tracking-tight text-neutral-900">
                  บทสรุป {stock.shortName}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-400">
                ย่อยประเด็นหลักและผลกระทบต่อดัชนีสหรัฐฯ ให้อ่านจบใน 5 วินาที
              </p>
            </div>

            {/* Right Clean Breathable Statement + US Market Impact Tags */}
            <div className="relative pl-5 lg:col-span-9 lg:pl-8">
              <span
                aria-hidden="true"
                className="absolute inset-y-1.5 left-0 w-[2px] rounded-full"
                style={{ backgroundColor: accent }}
              />

              <blockquote className="text-lg leading-[1.75] font-medium text-neutral-900 sm:text-[21px] sm:leading-[1.7] lg:text-[24px] lg:leading-[1.68]">
                {pulseSummary}
              </blockquote>

              {/* Concise US Market Impact Tags */}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                {impactTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-[#F7F7F6] px-3 py-1 text-[11.5px] font-medium text-neutral-600"
                  >
                    <Activity
                      className="h-3 w-3"
                      style={{ color: accent }}
                    />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  },
);
