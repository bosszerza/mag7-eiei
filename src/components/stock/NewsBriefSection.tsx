import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Layers,
  Newspaper,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { MarketPulseTone, StockProfile } from '../../types/stock';
import { useStockNews } from '../../hooks/useStockNews';
import { NewsReadingDrawer } from './NewsReadingDrawer';
import { getDisplayAccent, hexToRgba, MOTION_EASE } from './stockTheme';

interface NewsBriefSectionProps {
  stock: StockProfile;
}

function getPulseBadgeStyle(tone: MarketPulseTone): {
  pillClass: string;
  dotClass: string;
} {
  if (tone === 'positive') {
    return {
      pillClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
      dotClass: 'bg-emerald-500',
    };
  }
  if (tone === 'pressure') {
    return {
      pillClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
      dotClass: 'bg-rose-500',
    };
  }
  return {
    pillClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
    dotClass: 'bg-amber-500',
  };
}

export function NewsBriefSection({ stock }: NewsBriefSectionProps) {
  const [drawerIndex, setDrawerIndex] = useState<number | null>(null);
  const {
    items: newsItems,
    source: newsSource,
    translatedByAi,
    aiPulse,
    isLoading,
    refresh,
  } = useStockNews(stock);

  // Close reading drawer cleanly if user switches stocks
  useEffect(() => {
    setDrawerIndex(null);
  }, [stock.ticker]);

  const accent = getDisplayAccent(stock);
  const isLiveNews = newsSource !== 'fallback';

  const liveBadgeText = (() => {
    if (!isLiveNews) return `ข่าวจำลอง · ${newsItems.length} ข่าว`;
    const provider =
      newsSource === 'massive'
        ? 'Massive'
        : newsSource === 'hybrid'
          ? 'Massive + Finnhub'
          : 'Finnhub';
    return translatedByAi
      ? `${provider} + Gemini ไทย · ${newsItems.length} ข่าว`
      : `${provider} Live · ${newsItems.length} ข่าว`;
  })();

  const pulseTone: MarketPulseTone =
    aiPulse?.sentimentTone ??
    stock.marketImpact?.sentimentTone ??
    (stock.dailySentiment === 'positive' ? 'positive' : 'caution');

  const pulseLabel =
    aiPulse?.sentimentLabel ??
    stock.marketImpact?.sentimentLabel ??
    stock.dailyStatusLabel;

  const pulseSummary =
    aiPulse?.pulseSummary ??
    stock.marketImpact?.pulseSummary ??
    stock.aiNews[0]?.aiSummary ??
    stock.businessSummary;

  const impactTags =
    (aiPulse?.impactTags && aiPulse.impactTags.length > 0
      ? aiPulse.impactTags
      : stock.marketImpact?.impactTags) ?? [
      stock.sector,
      `น้ำหนักตลาด ${stock.marketCap}`,
    ];

  const badgeStyle = getPulseBadgeStyle(pulseTone);
  const leadStory = newsItems[0];
  const secondaryStories = newsItems.slice(1);

  return (
    <section
      id="news"
      aria-label="ข่าวและสรุป AI"
      className="scroll-mt-24"
    >
      {/* Part A: Magazine Editorial Pull-Quote (AI Market Pulse) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.48, ease: MOTION_EASE }}
        className="border-b border-neutral-200/75 pb-12 sm:pb-16"
      >
        {/* Top Meta Bar: Chapter Eyebrow + Live Finnhub/Gemini Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span>01 / AI EDITORIAL BRIEF &amp; MARKET PULSE</span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                isLiveNews
                  ? 'border-emerald-200/80 bg-emerald-50/75 text-emerald-700'
                  : 'border-neutral-200/75 bg-[#FAF9F6] text-neutral-500'
              }`}
            >
              {isLiveNews ? (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              ) : (
                <Newspaper className="h-3.5 w-3.5 text-neutral-400" />
              )}
              <span>{liveBadgeText}</span>
            </span>

            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              aria-label="รีเฟรชข่าวล่าสุด"
              title="รีเฟรชข่าวล่าสุด"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Magazine Pull-Quote Composition */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left Column: Sentiment & Market Impact Tags */}
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full"
                style={{
                  backgroundColor: hexToRgba(accent, 0.12),
                  color: accent,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="font-display text-sm font-bold text-neutral-900">
                สรุปสถานการณ์วันนี้
              </span>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle.pillClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${badgeStyle.dotClass}`}
                />
                <span>บรรยากาศตลาด: {pulseLabel}</span>
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {impactTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full border border-neutral-200/80 bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-neutral-600"
                >
                  <Activity className="h-2.5 w-2.5 text-neutral-400" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: Spacious Editorial Pull-Quote Statement */}
          <div className="relative pl-5 lg:col-span-8 lg:pl-7">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-0 w-[3px] rounded-full"
              style={{ backgroundColor: accent }}
            />
            <blockquote className="text-lg leading-[1.7] font-medium text-neutral-900 sm:text-xl lg:text-[22px] lg:leading-[1.65]">
              “{pulseSummary}”
            </blockquote>
          </div>
        </div>
      </motion.div>

      {/* Part B: Asymmetric Magazine Cover & Photo Grid (Zero Wall-of-Text) */}
      <div className="mt-12 sm:mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              ข่าวเด่นประจำวันของ {stock.shortName}
            </h2>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              คลิกที่การ์ดข่าวเพื่อเปิดอ่านบทวิเคราะห์ภาษาไทยแบบเต็มในหน้าต่างอ่าน
            </p>
          </div>
        </div>

        {/* Lead Feature Cover Story (Story 01) */}
        {leadStory && (
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            onClick={() => setDrawerIndex(0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setDrawerIndex(0);
              }
            }}
            className="group mt-7 grid cursor-pointer grid-cols-1 overflow-hidden rounded-[24px] border border-neutral-200/75 bg-[#FAF9F6] transition-all duration-300 hover:border-neutral-300 hover:bg-white lg:grid-cols-12"
          >
            {/* Large 16:10 Editorial Lead Photograph */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-200 lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
              <img
                src={leadStory.image}
                alt={leadStory.title}
                onError={(e) => {
                  const fallbackUrl = `${window.location.origin}${stock.hqImage}`;
                  if (e.currentTarget.src !== fallbackUrl) {
                    e.currentTarget.src = stock.hqImage;
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-950/35 via-transparent to-transparent"
              />
              <span className="tabular-nums-financial absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-950/75 px-3 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>FEATURED · 01</span>
              </span>
            </div>

            {/* Editorial Cover Typography */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      leadStory.sentiment === 'bullish'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        leadStory.sentiment === 'bullish'
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                    />
                    {leadStory.sentiment === 'bullish' ? 'เชิงบวก' : 'เฝ้าระวัง'}
                  </span>
                  <span className="font-semibold text-neutral-700">
                    {leadStory.source}
                  </span>
                  <span className="text-neutral-300">·</span>
                  <span className="tabular-nums-financial text-neutral-400">
                    {leadStory.date}
                  </span>
                </div>

                <h3 className="font-display mt-4 text-xl leading-snug font-bold tracking-tight text-neutral-950 transition-colors group-hover:text-neutral-700 sm:text-2xl lg:text-[26px]">
                  {leadStory.title}
                </h3>

                <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-neutral-600">
                  {leadStory.aiSummary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/75 pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                  <Layers className="h-3.5 w-3.5 text-neutral-400" />
                  <span className="max-w-[190px] truncate">
                    {leadStory.affectedSegment}
                  </span>
                </span>

                <span
                  className="inline-flex items-center gap-1 text-xs font-bold transition-transform duration-300 group-hover:translate-x-1"
                  style={{ color: accent }}
                >
                  <span>อ่านบทวิเคราะห์ AI</span>
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </motion.article>
        )}

        {/* Secondary Magazine Gallery Grid (Stories 02–06) */}
        {secondaryStories.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {secondaryStories.map((item, idx) => {
              const storyIndex = idx + 1;
              const isBullish = item.sentiment === 'bullish';

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.07, 0.35),
                    ease: MOTION_EASE,
                  }}
                  onClick={() => setDrawerIndex(storyIndex)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDrawerIndex(storyIndex);
                    }
                  }}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-neutral-200/70 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.18)]"
                >
                  {/* Clean Photo Card Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        const fallbackUrl = `${window.location.origin}${stock.hqImage}`;
                        if (e.currentTarget.src !== fallbackUrl) {
                          e.currentTarget.src = stock.hqImage;
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="tabular-nums-financial absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-neutral-900 backdrop-blur-sm">
                      {String(storyIndex + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${
                        isBullish
                          ? 'bg-emerald-500/90 text-white'
                          : 'bg-amber-500/90 text-white'
                      }`}
                    >
                      {isBullish ? 'เชิงบวก' : 'เฝ้าระวัง'}
                    </span>
                  </div>

                  {/* Minimalist Magazine Card Caption (Headline Only — Zero Clutter) */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <span className="truncate font-semibold text-neutral-600">
                          {item.source}
                        </span>
                        <span>·</span>
                        <span className="tabular-nums-financial shrink-0">
                          {item.date}
                        </span>
                      </div>

                      <h3 className="font-display mt-2.5 line-clamp-3 text-[15.5px] leading-snug font-bold text-neutral-950 transition-colors group-hover:text-neutral-700">
                        {item.title}
                      </h3>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3.5 text-[11.5px]">
                      <span className="truncate text-neutral-400">
                        {item.affectedSegment}
                      </span>
                      <span
                        className="inline-flex shrink-0 items-center gap-0.5 font-semibold transition-transform duration-300 group-hover:translate-x-0.5"
                        style={{ color: accent }}
                      >
                        <span>อ่านสรุป</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Slide-Over Editorial Reading Drawer */}
      <NewsReadingDrawer
        stock={stock}
        items={newsItems}
        activeIndex={drawerIndex}
        onClose={() => setDrawerIndex(null)}
        onChangeIndex={setDrawerIndex}
      />
    </section>
  );
}
