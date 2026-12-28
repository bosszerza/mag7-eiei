import { useCallback, useEffect, useState } from 'react';
import type {
  AiNewsItem,
  MarketPulseTone,
  SentimentType,
  StockProfile,
  StockTicker,
} from '../types/stock';

interface ApiArticle {
  id: string;
  headline: string;
  summary: string;
  keyTakeaway?: string;
  sentiment?: SentimentType;
  affectedSegment?: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
  category: string;
}

export interface LiveAiPulse {
  pulseSummary: string;
  sentimentTone: MarketPulseTone;
  sentimentLabel: string;
  impactTags: string[];
}

export type NewsProviderSource = 'massive' | 'hybrid' | 'finnhub' | 'fallback';

interface NewsApiResponse {
  source: NewsProviderSource;
  translatedByAi?: boolean;
  symbol: string;
  updatedAt: string;
  reason?: string;
  aiPulse?: LiveAiPulse;
  items: ApiArticle[];
}

export interface StockNewsResult {
  items: AiNewsItem[];
  source: NewsProviderSource;
  translatedByAi: boolean;
  aiPulse?: LiveAiPulse;
  isLoading: boolean;
  updatedAt: string | null;
  reason?: string;
  refresh: () => void;
}

interface CachedEntry {
  expiresAt: number;
  source: NewsProviderSource;
  translatedByAi: boolean;
  aiPulse?: LiveAiPulse;
  updatedAt: string;
  reason?: string;
  items: AiNewsItem[];
}

const CLIENT_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours client-side cache
const clientNewsCache = new Map<StockTicker, CachedEntry>();

const THAI_SHORT_MONTHS = [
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

const CAUTION_KEYWORDS = [
  'lawsuit',
  'antitrust',
  'probe',
  'investigat',
  'fine',
  'penalty',
  'tariff',
  'ban',
  'restrict',
  'export control',
  'drop',
  'fall',
  'decline',
  'slump',
  'warning',
  'recall',
  'risk',
  'pressure',
  'downgrade',
  'cut',
  'concern',
  'doj',
  'dma',
];

function formatUnixToThaiLabel(unixSec: number): string {
  if (!unixSec || Number.isNaN(unixSec)) return 'ล่าสุด';
  const d = new Date(unixSec * 1000);
  const now = new Date();

  const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes(),
  ).padStart(2, '0')} น.`;

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfTarget = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
  ).getTime();
  const diffDays = Math.round(
    (startOfToday - startOfTarget) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 0) return `วันนี้ • ${timeStr}`;
  if (diffDays === 1) return `เมื่อวาน • ${timeStr}`;
  return `${d.getDate()} ${THAI_SHORT_MONTHS[d.getMonth()]} • ${timeStr}`;
}

function inferSentiment(headline: string, summary: string): SentimentType {
  const haystack = `${headline} ${summary}`.toLowerCase();
  return CAUTION_KEYWORDS.some((kw) => haystack.includes(kw))
    ? 'caution'
    : 'bullish';
}

function inferAffectedSegment(
  stock: StockProfile,
  headline: string,
  summary: string,
): string {
  const haystack = `${headline} ${summary}`.toLowerCase();

  for (const seg of stock.revenueMix) {
    const tokens = seg.name
      .toLowerCase()
      .split(/[\s/&(),]+/)
      .filter((t) => t.length >= 3);
    if (tokens.some((token) => haystack.includes(token))) {
      return `${seg.name} (~${seg.share}%)`;
    }
  }

  const primary = stock.revenueMix[0];
  return primary ? `${primary.name} (~${primary.share}%)` : stock.sector;
}

const GENERIC_PUBLISHER_IMAGE_PATTERNS = [
  'yahoo_finance',
  'yimg.com/rz/stage',
  'yimg.com/cv/apiv2',
  'finnhub.io/static',
  'static.seekingalpha.com/assets',
  'benzinga.com/files/images/story',
  'default-image',
  'placeholder',
  'brand_logo',
  'site-logo',
  '.svg',
];

const EDITORIAL_FALLBACK_IMAGES = [
  '/images/editorial/ai-chip.jpg',
  '/images/editorial/cloud-infra.jpg',
  '/images/editorial/hardware.jpg',
  '/images/editorial/keynote-banner.jpg',
];

function isUsableEditorialPhoto(url: string | undefined): boolean {
  if (!url || !url.startsWith('http')) return false;
  const lower = url.toLowerCase();
  return !GENERIC_PUBLISHER_IMAGE_PATTERNS.some((pat) => lower.includes(pat));
}

function mapFinnhubToNewsItems(
  stock: StockProfile,
  articles: ApiArticle[],
): AiNewsItem[] {
  const fallbackPool = [stock.hqImage, ...EDITORIAL_FALLBACK_IMAGES];

  return articles.map((article, index) => {
    const sentiment =
      article.sentiment ?? inferSentiment(article.headline, article.summary);
    const affectedSegment =
      article.affectedSegment ??
      inferAffectedSegment(stock, article.headline, article.summary);
    const hasEditorialPhoto = isUsableEditorialPhoto(article.image);
    const fallbackImage = fallbackPool[index % fallbackPool.length];

    return {
      id: article.id,
      title: article.headline,
      date: formatUnixToThaiLabel(article.datetime),
      source: article.source,
      sourceUrl: article.url,
      image: hasEditorialPhoto ? article.image : fallbackImage,
      sentiment,
      affectedSegment,
      aiSummary:
        article.summary ||
        `ข่าวล่าสุดของ ${stock.name} (${stock.ticker}) จาก ${article.source} — กดเปิดอ่านข่าวต้นทางเพื่อดูรายละเอียดฉบับเต็ม`,
      keyTakeaway:
        article.keyTakeaway ||
        `ข่าวสดจาก ${article.source} ที่เกี่ยวข้องกับกลุ่ม ${affectedSegment} ของ ${stock.shortName}`,
    };
  });
}

export function useStockNews(stock: StockProfile): StockNewsResult {
  const cachedNow = clientNewsCache.get(stock.ticker);
  const isCacheFresh =
    cachedNow !== undefined && cachedNow.expiresAt > Date.now();

  const [state, setState] = useState<{
    items: AiNewsItem[];
    source: NewsProviderSource;
    translatedByAi: boolean;
    aiPulse?: LiveAiPulse;
    isLoading: boolean;
    updatedAt: string | null;
    reason?: string;
  }>(() =>
    isCacheFresh && cachedNow
      ? {
          items: cachedNow.items,
          source: cachedNow.source,
          translatedByAi: cachedNow.translatedByAi,
          aiPulse: cachedNow.aiPulse,
          isLoading: false,
          updatedAt: cachedNow.updatedAt,
          reason: cachedNow.reason,
        }
      : {
          items: stock.aiNews,
          source: 'fallback',
          translatedByAi: false,
          isLoading: true,
          updatedAt: null,
        },
  );

  const loadNews = useCallback(
    async (forceRefresh = false, signal?: AbortSignal) => {
      const existing = clientNewsCache.get(stock.ticker);
      if (!forceRefresh && existing && existing.expiresAt > Date.now()) {
        setState({
          items: existing.items,
          source: existing.source,
          translatedByAi: existing.translatedByAi,
          aiPulse: existing.aiPulse,
          isLoading: false,
          updatedAt: existing.updatedAt,
          reason: existing.reason,
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        items: existing?.items ?? stock.aiNews,
        isLoading: true,
      }));

      try {
        const query = `/api/news?symbol=${encodeURIComponent(stock.ticker)}${
          forceRefresh ? '&refresh=1' : ''
        }`;
        const res = await fetch(query, { signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as NewsApiResponse;
        if (signal?.aborted) return;

        if (data.source !== 'fallback' && data.items.length > 0) {
          const mapped = mapFinnhubToNewsItems(stock, data.items);
          const translatedByAi = Boolean(data.translatedByAi);
          const clientTtl = translatedByAi ? CLIENT_CACHE_TTL_MS : 60 * 1000;
          clientNewsCache.set(stock.ticker, {
            expiresAt: Date.now() + clientTtl,
            source: data.source,
            translatedByAi,
            aiPulse: data.aiPulse,
            updatedAt: data.updatedAt,
            items: mapped,
          });
          setState({
            items: mapped,
            source: data.source,
            translatedByAi,
            aiPulse: data.aiPulse,
            isLoading: false,
            updatedAt: data.updatedAt,
          });
        } else {
          clientNewsCache.set(stock.ticker, {
            expiresAt: Date.now() + 2 * 60 * 1000,
            source: 'fallback',
            translatedByAi: false,
            updatedAt: data.updatedAt,
            reason: data.reason,
            items: stock.aiNews,
          });
          setState({
            items: stock.aiNews,
            source: 'fallback',
            translatedByAi: false,
            isLoading: false,
            updatedAt: data.updatedAt,
            reason: data.reason,
          });
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setState({
          items: stock.aiNews,
          source: 'fallback',
          translatedByAi: false,
          isLoading: false,
          updatedAt: null,
          reason: 'fetch_error',
        });
      }
    },
    [stock],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadNews(false, controller.signal);
    return () => controller.abort();
  }, [loadNews]);

  const refresh = useCallback(() => {
    void loadNews(true);
  }, [loadNews]);

  return {
    ...state,
    refresh,
  };
}
