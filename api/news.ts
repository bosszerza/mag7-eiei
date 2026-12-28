import { GoogleGenAI } from '@google/genai';

export interface FinnhubRawNewsItem {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export interface NormalizedFinnhubArticle {
  id: string;
  headline: string;
  summary: string;
  keyTakeaway?: string;
  sentiment?: 'bullish' | 'caution';
  affectedSegment?: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
  category: string;
}

export interface LiveAiPulse {
  pulseSummary: string;
  sentimentTone: 'positive' | 'caution' | 'pressure';
  sentimentLabel: string;
  impactTags: string[];
}

export interface NewsApiPayload {
  source: 'finnhub' | 'fallback';
  translatedByAi: boolean;
  symbol: string;
  updatedAt: string;
  reason?: string;
  aiPulse?: LiveAiPulse;
  items: NormalizedFinnhubArticle[];
}

const ALLOWED_SYMBOLS = new Set([
  'NVDA',
  'AAPL',
  'MSFT',
  'GOOGL',
  'AMZN',
  'META',
  'TSLA',
]);

const STOCK_CONTEXT_MAP: Record<string, string> = {
  NVDA: 'NVIDIA (Data Center AI GPUs ~88%, Gaming ~9%, Pro Viz ~2%, Auto ~1%)',
  AAPL: 'Apple (iPhone ~49%, Services ~26%, Wearables ~10%, Mac ~8%, iPad ~7%)',
  MSFT: 'Microsoft (Intelligent Cloud/Azure ~43%, Productivity/M365 ~37%, Personal Computing ~20%)',
  GOOGL: 'Alphabet/Google (Search ~56%, Google Cloud ~13%, Subscriptions/Devices ~12%, YouTube ~10%, Network ~9%)',
  AMZN: 'Amazon (Online/Physical Stores ~42%, 3P Seller/FBA ~24%, AWS Cloud ~17%, Ads ~9%, Prime ~8%)',
  META: 'Meta Platforms (Family of Apps/Ads ~98%, Reality Labs ~2%)',
  TSLA: 'Tesla (Automotive/EV & FSD ~79%, Services/Supercharger ~11%, Energy Storage/Megapack ~10%)',
};

const CACHE_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours server-side cache (morning/afternoon/evening cadence)
const memoryCache = new Map<
  string,
  { expiresAt: number; payload: NewsApiPayload }
>();

function formatDateYMD(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface GeminiEnrichmentResult {
  pulse?: LiveAiPulse;
  articles?: Array<{
    id: string;
    titleTh: string;
    summaryTh: string;
    keyTakeawayTh: string;
    sentiment: 'bullish' | 'caution';
    affectedSegment: string;
  }>;
}

const GEMINI_NEWS_SCHEMA = {
  type: 'object',
  properties: {
    pulse: {
      type: 'object',
      properties: {
        pulseSummary: {
          type: 'string',
          description: '2-3 concise Thai editorial sentences summarizing today situation for this stock and its impact on the US stock market',
        },
        sentimentTone: {
          type: 'string',
          enum: ['positive', 'caution', 'pressure'],
        },
        sentimentLabel: {
          type: 'string',
          enum: ['เชิงบวก', 'เฝ้าระวัง', 'แรงกดดัน'],
        },
        impactTags: {
          type: 'array',
          items: { type: 'string' },
          description: '3 short Thai market impact tags (2-4 words each)',
        },
      },
      required: ['pulseSummary', 'sentimentTone', 'sentimentLabel', 'impactTags'],
    },
    articles: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          titleTh: {
            type: 'string',
            description: 'Sharp editorial Thai headline',
          },
          summaryTh: {
            type: 'string',
            description: '2-3 clear Thai sentences explaining the news and business impact',
          },
          keyTakeawayTh: {
            type: 'string',
            description: '1 concise Thai sentence key takeaway for investors (educational, non-advisory)',
          },
          sentiment: {
            type: 'string',
            enum: ['bullish', 'caution'],
          },
          affectedSegment: {
            type: 'string',
            description: 'Most relevant revenue segment name with approximate share %, e.g. Data Center (~88%)',
          },
        },
        required: [
          'id',
          'titleTh',
          'summaryTh',
          'keyTakeawayTh',
          'sentiment',
          'affectedSegment',
        ],
      },
    },
  },
  required: ['pulse', 'articles'],
};

async function enrichNewsWithGemini(
  symbol: string,
  articles: NormalizedFinnhubArticle[],
  geminiApiKey: string,
  modelName = 'gemini-helium',
): Promise<{
  items: NormalizedFinnhubArticle[];
  aiPulse?: LiveAiPulse;
  translatedByAi: boolean;
}> {
  try {
    const ai = new GoogleGenAI({ apiKey: geminiApiKey });
    const stockContext = STOCK_CONTEXT_MAP[symbol] ?? symbol;

    const compactInput = articles.map((a) => ({
      id: a.id,
      source: a.source,
      headline: a.headline,
      summary: a.summary.slice(0, 420),
    }));

    const prompt = [
      `คุณคือบรรณาธิการข่าวการเงินสหรัฐฯ สไตล์นิตยสารระดับพรีเมียมสำหรับนักลงทุนไทย (เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน)`,
      `บริษัท: ${stockContext}`,
      `แปลและสรุปข่าวล่าสุดต่อไปนี้เป็นภาษาไทยที่อ่านคม กระชับ ชัดเจน และวิเคราะห์ผลกระทบต่อกลุ่มรายได้หลักและตลาดหุ้นสหรัฐฯ (S&P 500 / Nasdaq-100):`,
      JSON.stringify(compactInput),
    ].join('\n\n');

    const interaction = await ai.interactions.create({
      model: modelName,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: GEMINI_NEWS_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      return { items: articles, translatedByAi: false };
    }

    const parsed = JSON.parse(rawText) as GeminiEnrichmentResult;
    if (!Array.isArray(parsed.articles) || parsed.articles.length === 0) {
      return { items: articles, translatedByAi: false };
    }

    const byId = new Map(parsed.articles.map((entry) => [entry.id, entry]));

    const merged = articles.map((article) => {
      const tr = byId.get(article.id);
      if (!tr) return article;
      return {
        ...article,
        headline: tr.titleTh?.trim() || article.headline,
        summary: tr.summaryTh?.trim() || article.summary,
        keyTakeaway: tr.keyTakeawayTh?.trim() || undefined,
        sentiment:
          tr.sentiment === 'caution'
            ? ('caution' as const)
            : ('bullish' as const),
        affectedSegment: tr.affectedSegment?.trim() || undefined,
      };
    });

    const validPulse =
      parsed.pulse &&
      typeof parsed.pulse.pulseSummary === 'string' &&
      parsed.pulse.pulseSummary.trim().length > 0
        ? {
            pulseSummary: parsed.pulse.pulseSummary.trim(),
            sentimentTone: parsed.pulse.sentimentTone,
            sentimentLabel: parsed.pulse.sentimentLabel,
            impactTags: Array.isArray(parsed.pulse.impactTags)
              ? parsed.pulse.impactTags.slice(0, 4)
              : [],
          }
        : undefined;

    return {
      items: merged,
      aiPulse: validPulse,
      translatedByAi: true,
    };
  } catch {
    // Gracefully fall back to original English Finnhub articles
    return { items: articles, translatedByAi: false };
  }
}

export interface NewsFetchOptions {
  finnhubApiKey?: string;
  geminiApiKey?: string;
  geminiModel?: string;
  forceRefresh?: boolean;
}

export async function fetchFinnhubCompanyNews(
  rawSymbol: string,
  options: NewsFetchOptions = {},
): Promise<NewsApiPayload> {
  const {
    finnhubApiKey,
    geminiApiKey,
    geminiModel = 'gemini-helium',
    forceRefresh = false,
  } = options;

  const symbol = rawSymbol.trim().toUpperCase();

  if (!ALLOWED_SYMBOLS.has(symbol)) {
    return {
      source: 'fallback',
      translatedByAi: false,
      symbol,
      updatedAt: new Date().toISOString(),
      reason: 'unsupported_symbol',
      items: [],
    };
  }

  if (!finnhubApiKey) {
    return {
      source: 'fallback',
      translatedByAi: false,
      symbol,
      updatedAt: new Date().toISOString(),
      reason: 'missing_api_key',
      items: [],
    };
  }

  const cacheKey = `${symbol}:${geminiApiKey ? 'th' : 'en'}`;
  const now = Date.now();
  const cached = memoryCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.payload;
  }

  const toDate = new Date();
  const fromDate = new Date(toDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  const endpoint = `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(
    symbol,
  )}&from=${formatDateYMD(fromDate)}&to=${formatDateYMD(
    toDate,
  )}&token=${encodeURIComponent(finnhubApiKey)}`;

  try {
    const fetchFn = (
      globalThis as unknown as {
        fetch: (
          input: string,
          init?: { headers?: Record<string, string> },
        ) => Promise<{
          ok: boolean;
          status: number;
          json: () => Promise<unknown>;
        }>;
      }
    ).fetch;

    const res = await fetchFn(endpoint, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      return {
        source: 'fallback',
        translatedByAi: false,
        symbol,
        updatedAt: new Date().toISOString(),
        reason: `finnhub_http_${res.status}`,
        items: [],
      };
    }

    const raw = (await res.json()) as unknown;
    if (!Array.isArray(raw)) {
      return {
        source: 'fallback',
        translatedByAi: false,
        symbol,
        updatedAt: new Date().toISOString(),
        reason: 'invalid_response',
        items: [],
      };
    }

    const seenHeadlines = new Set<string>();
    const normalized: NormalizedFinnhubArticle[] = [];

    const sorted = (raw as FinnhubRawNewsItem[])
      .filter(
        (item) =>
          item &&
          typeof item.headline === 'string' &&
          item.headline.trim().length > 0 &&
          typeof item.url === 'string' &&
          item.url.startsWith('http'),
      )
      .sort((a, b) => (b.datetime ?? 0) - (a.datetime ?? 0));

    for (const item of sorted) {
      const key = item.headline.trim().toLowerCase();
      if (seenHeadlines.has(key)) continue;
      seenHeadlines.add(key);

      normalized.push({
        id: `finnhub-${symbol}-${item.id || item.datetime}`,
        headline: item.headline.trim(),
        summary: (item.summary ?? '').trim(),
        source: (item.source ?? 'Finnhub').trim(),
        url: item.url.trim(),
        image: typeof item.image === 'string' ? item.image.trim() : '',
        datetime: item.datetime,
        category: (item.category ?? 'company').trim(),
      });

      if (normalized.length >= 6) break;
    }

    if (normalized.length === 0) {
      return {
        source: 'fallback',
        translatedByAi: false,
        symbol,
        updatedAt: new Date().toISOString(),
        reason: 'empty_results',
        items: [],
      };
    }

    let finalItems = normalized;
    let aiPulse: LiveAiPulse | undefined;
    let translatedByAi = false;

    if (geminiApiKey) {
      const enriched = await enrichNewsWithGemini(
        symbol,
        normalized,
        geminiApiKey,
        geminiModel,
      );
      finalItems = enriched.items;
      aiPulse = enriched.aiPulse;
      translatedByAi = enriched.translatedByAi;
    }

    const payload: NewsApiPayload = {
      source: 'finnhub',
      translatedByAi,
      symbol,
      updatedAt: new Date().toISOString(),
      aiPulse,
      items: finalItems,
    };

    memoryCache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      payload,
    });

    return payload;
  } catch {
    return {
      source: 'fallback',
      translatedByAi: false,
      symbol,
      updatedAt: new Date().toISOString(),
      reason: 'network_error',
      items: [],
    };
  }
}

interface VercelLikeRequest {
  query?: Record<string, string | string[] | undefined>;
  url?: string;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
) {
  const rawSym = req.query?.symbol;
  const symbol = Array.isArray(rawSym) ? (rawSym[0] ?? '') : (rawSym ?? '');
  const forceRefresh = req.query?.refresh === '1';

  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;

  const payload = await fetchFinnhubCompanyNews(symbol, {
    finnhubApiKey: env?.FINNHUB_API_KEY,
    geminiApiKey: env?.GEMINI_API_KEY,
    geminiModel: env?.GEMINI_MODEL || 'gemini-helium',
    forceRefresh,
  });

  if (payload.source === 'finnhub') {
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=10800, stale-while-revalidate=3600',
    );
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }

  res.status(200).json(payload);
}
