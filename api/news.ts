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

interface PolygonRawInsight {
  ticker?: string;
  sentiment?: 'positive' | 'negative' | 'neutral' | string;
  sentiment_reasoning?: string;
}

interface PolygonRawNewsItem {
  id?: string;
  title?: string;
  description?: string;
  article_url?: string;
  image_url?: string;
  published_utc?: string;
  tickers?: string[];
  publisher?: {
    name?: string;
  };
  insights?: PolygonRawInsight[];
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

export type NewsProviderSource = 'massive' | 'hybrid' | 'finnhub' | 'fallback';

export interface NewsApiPayload {
  source: NewsProviderSource;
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

const STOCK_RELEVANCE_KEYWORDS: Record<string, string[]> = {
  NVDA: ['nvidia', 'nvda', 'blackwell', 'cuda', 'jensen huang', 'geforce', 'hopper', 'rubin'],
  AAPL: ['apple', 'aapl', 'iphone', 'ipad', 'macbook', 'tim cook', 'app store', 'apple intelligence'],
  MSFT: ['microsoft', 'msft', 'azure', 'copilot', 'satya nadella', 'windows', 'xbox'],
  GOOGL: ['alphabet', 'google', 'googl', 'youtube', 'waymo', 'gemini', 'sundar pichai', 'tpu'],
  AMZN: ['amazon', 'amzn', 'aws', 'prime', 'andy jassy', 'trainium', 'kuiper'],
  META: ['meta', 'facebook', 'instagram', 'whatsapp', 'threads', 'zuckerberg', 'llama', 'reality labs'],
  TSLA: ['tesla', 'tsla', 'elon musk', 'cybertruck', 'megapack', 'robotaxi', 'fsd', 'optimus'],
};

const CACHE_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours server-side cache (morning/afternoon/evening cadence)
const memoryCache = new Map<
  string,
  { expiresAt: number; payload: NewsApiPayload }
>();

type GlobalFetch = (
  input: string,
  init?: { headers?: Record<string, string> },
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

function getFetch(): GlobalFetch {
  return (globalThis as unknown as { fetch: GlobalFetch }).fetch;
}

function formatDateYMD(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const SPAM_NEWS_PATTERNS = [
  'investor alert',
  'shareholder alert',
  'class action',
  'encouraged to contact',
  'reminds investors',
  'deadline alert',
  'law offices of',
  'hagens berman',
  'rosen law',
  'pomerantz',
  'levi & korsinsky',
  'schall law',
  'bronstein, gewirtz',
  'kessler topaz',
  'kahn swick',
  'glancy prongay',
];

function isLawFirmSpam(headline: string, summary: string): boolean {
  const hay = `${headline} ${summary}`.toLowerCase();
  return SPAM_NEWS_PATTERNS.some((pat) => hay.includes(pat));
}

function isRelevantToSymbol(
  symbol: string,
  headline: string,
  summary: string,
): boolean {
  const keywords = STOCK_RELEVANCE_KEYWORDS[symbol];
  if (!keywords) return true;
  const hay = `${headline} ${summary}`.toLowerCase();
  return keywords.some((kw) => hay.includes(kw));
}

/**
 * Fetches curated company news from Massive (formerly Polygon.io) /v2/reference/news.
 */
async function fetchFromMassivePolygon(
  symbol: string,
  apiKey: string,
): Promise<NormalizedFinnhubArticle[]> {
  const fetchFn = getFetch();
  const query = `ticker=${encodeURIComponent(
    symbol,
  )}&limit=25&order=desc&sort=published_utc`;
  const endpoints = [
    `https://api.massive.com/v2/reference/news?${query}`,
    `https://api.polygon.io/v2/reference/news?${query}`,
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetchFn(endpoint, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || res.status === 429) {
          return [];
        }
        continue;
      }

      const data = (await res.json()) as { results?: PolygonRawNewsItem[] };
      if (!Array.isArray(data.results) || data.results.length === 0) {
        return [];
      }

      const valid = data.results.filter(
        (item) =>
          item &&
          typeof item.title === 'string' &&
          item.title.trim().length > 0 &&
          typeof item.article_url === 'string' &&
          item.article_url.startsWith('http') &&
          !isLawFirmSpam(item.title, item.description ?? ''),
      );

      // Prioritize articles that directly mention the company/ticker first
      const prioritized = [
        ...valid.filter((item) =>
          isRelevantToSymbol(symbol, item.title ?? '', item.description ?? ''),
        ),
        ...valid.filter(
          (item) =>
            !isRelevantToSymbol(
              symbol,
              item.title ?? '',
              item.description ?? '',
            ),
        ),
      ];

      const seenHeadlines = new Set<string>();
      const publisherCounts = new Map<string, number>();
      const results: NormalizedFinnhubArticle[] = [];

      const pushItem = (item: PolygonRawNewsItem) => {
        const title = (item.title ?? '').trim();
        const headlineKey = title.toLowerCase();
        if (seenHeadlines.has(headlineKey)) return false;

        const publisher = (item.publisher?.name ?? 'Massive News').trim();
        const pubKey = publisher.toLowerCase();

        seenHeadlines.add(headlineKey);
        publisherCounts.set(pubKey, (publisherCounts.get(pubKey) ?? 0) + 1);

        const matchingInsight = Array.isArray(item.insights)
          ? item.insights.find(
              (ins) => ins.ticker?.toUpperCase() === symbol,
            )
          : undefined;

        const rawDesc = (item.description ?? '').trim();
        const insightNote = matchingInsight?.sentiment_reasoning?.trim();
        const combinedSummary =
          rawDesc && insightNote && !rawDesc.includes(insightNote)
            ? `${rawDesc} (${insightNote})`
            : rawDesc || insightNote || '';

        const publishedMs = item.published_utc
          ? Date.parse(item.published_utc)
          : Date.now();
        const datetimeSec = Number.isNaN(publishedMs)
          ? Math.floor(Date.now() / 1000)
          : Math.floor(publishedMs / 1000);

        const sentiment: 'bullish' | 'caution' | undefined =
          matchingInsight?.sentiment === 'positive'
            ? 'bullish'
            : matchingInsight?.sentiment === 'negative'
              ? 'caution'
              : undefined;

        results.push({
          id: `massive-${symbol}-${item.id || datetimeSec}`,
          headline: title,
          summary: combinedSummary,
          sentiment,
          source: publisher,
          url: (item.article_url ?? '').trim(),
          image: typeof item.image_url === 'string' ? item.image_url.trim() : '',
          datetime: datetimeSec,
          category: 'company',
        });
        return true;
      };

      // Pass 1: maximize publisher diversity (max 2 per publisher)
      for (const item of prioritized) {
        const pubKey = (item.publisher?.name ?? 'Massive News')
          .trim()
          .toLowerCase();
        if ((publisherCounts.get(pubKey) ?? 0) >= 2) continue;
        pushItem(item);
        if (results.length >= 6) break;
      }

      // Pass 2: top up to 6 from remaining clean relevant Massive items if needed
      if (results.length < 6) {
        for (const item of prioritized) {
          pushItem(item);
          if (results.length >= 6) break;
        }
      }

      return results;
    } catch {
      continue;
    }
  }

  return [];
}

/**
 * Fetches company news from Finnhub /company-news with relevance filtering & source diversity.
 */
async function fetchFromFinnhub(
  symbol: string,
  apiKey: string,
): Promise<NormalizedFinnhubArticle[]> {
  const fetchFn = getFetch();
  const toDate = new Date();
  const fromDate = new Date(toDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  const endpoint = `https://finnhub.io/api/v1/company-news?symbol=${encodeURIComponent(
    symbol,
  )}&from=${formatDateYMD(fromDate)}&to=${formatDateYMD(
    toDate,
  )}&token=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetchFn(endpoint, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];

    const raw = (await res.json()) as unknown;
    if (!Array.isArray(raw)) return [];

    const sorted = (raw as FinnhubRawNewsItem[])
      .filter(
        (item) =>
          item &&
          typeof item.headline === 'string' &&
          item.headline.trim().length > 0 &&
          typeof item.url === 'string' &&
          item.url.startsWith('http') &&
          !isLawFirmSpam(item.headline, item.summary ?? ''),
      )
      .sort((a, b) => (b.datetime ?? 0) - (a.datetime ?? 0));

    // Prefer items that explicitly mention the company/ticker
    const relevant = sorted.filter((item) =>
      isRelevantToSymbol(symbol, item.headline, item.summary ?? ''),
    );
    const pool = relevant.length >= 4 ? relevant : sorted;

    const seenHeadlines = new Set<string>();
    const nonYahoo = pool.filter(
      (i) => (i.source ?? '').trim().toLowerCase() !== 'yahoo',
    );
    const yahoo = pool.filter(
      (i) => (i.source ?? '').trim().toLowerCase() === 'yahoo',
    );

    // Interleave up to 2 non-Yahoo items with freshest Yahoo items for diversity
    const ordered = [...nonYahoo.slice(0, 2), ...yahoo, ...nonYahoo.slice(2)];
    const results: NormalizedFinnhubArticle[] = [];

    for (const item of ordered) {
      const key = item.headline.trim().toLowerCase();
      if (seenHeadlines.has(key)) continue;
      seenHeadlines.add(key);

      results.push({
        id: `finnhub-${symbol}-${item.id || item.datetime}`,
        headline: item.headline.trim(),
        summary: (item.summary ?? '').trim(),
        source: (item.source ?? 'Finnhub').trim(),
        url: item.url.trim(),
        image: typeof item.image === 'string' ? item.image.trim() : '',
        datetime: item.datetime,
        category: (item.category ?? 'company').trim(),
      });

      if (results.length >= 6) break;
    }

    return results.sort((a, b) => b.datetime - a.datetime);
  } catch {
    return [];
  }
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
          description:
            '2-3 concise Thai editorial sentences summarizing today situation for this stock and its impact on the US stock market',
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
      required: [
        'pulseSummary',
        'sentimentTone',
        'sentimentLabel',
        'impactTags',
      ],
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
            description:
              '2-3 clear Thai sentences explaining the news and business impact',
          },
          keyTakeawayTh: {
            type: 'string',
            description:
              '1 concise Thai sentence key takeaway for investors (educational, non-advisory)',
          },
          sentiment: {
            type: 'string',
            enum: ['bullish', 'caution'],
          },
          affectedSegment: {
            type: 'string',
            description:
              'Most relevant revenue segment name with approximate share %, e.g. Data Center (~88%)',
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
  preferredModel = 'gemini-3.5-flash-lite',
): Promise<{
  items: NormalizedFinnhubArticle[];
  aiPulse?: LiveAiPulse;
  translatedByAi: boolean;
}> {
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });
  const stockContext = STOCK_CONTEXT_MAP[symbol] ?? symbol;

  const compactInput = articles.map((a) => ({
    id: a.id,
    source: a.source,
    headline: a.headline,
    summary: a.summary.slice(0, 320),
  }));

  const prompt = [
    `คุณคือบรรณาธิการข่าวการเงินสหรัฐฯ สไตล์นิตยสารระดับพรีเมียมสำหรับนักลงทุนไทย (เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน)`,
    `บริษัท: ${stockContext}`,
    `แปลและสรุปข่าวล่าสุดต่อไปนี้เป็นภาษาไทยที่อ่านคม กระชับ ชัดเจน และวิเคราะห์ผลกระทบต่อกลุ่มรายได้หลักและตลาดหุ้นสหรัฐฯ (S&P 500 / Nasdaq-100):`,
    JSON.stringify(compactInput),
  ].join('\n\n');

  const modelsToTry = Array.from(
    new Set([preferredModel, 'gemini-3.5-flash-lite', 'gemini-helium']),
  );

  for (const modelName of modelsToTry) {
    try {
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

      const rawText = interaction.output_text?.trim();
      if (!rawText) continue;

      const cleanedJson = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson) as GeminiEnrichmentResult;
      if (!Array.isArray(parsed.articles) || parsed.articles.length === 0) {
        continue;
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
      continue;
    }
  }

  return { items: articles, translatedByAi: false };
}

export interface NewsFetchOptions {
  polygonApiKey?: string;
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
    polygonApiKey,
    finnhubApiKey,
    geminiApiKey,
    geminiModel = 'gemini-3.5-flash-lite',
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

  if (!polygonApiKey && !finnhubApiKey) {
    return {
      source: 'fallback',
      translatedByAi: false,
      symbol,
      updatedAt: new Date().toISOString(),
      reason: 'missing_api_key',
      items: [],
    };
  }

  const providerTag = `${polygonApiKey ? 'm' : ''}${finnhubApiKey ? 'f' : ''}`;
  const cacheKey = `${symbol}:${providerTag}:${geminiApiKey ? 'th' : 'en'}`;
  const now = Date.now();
  const cached = memoryCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.payload;
  }

  let massiveItems: NormalizedFinnhubArticle[] = [];
  let finnhubItems: NormalizedFinnhubArticle[] = [];

  if (polygonApiKey) {
    massiveItems = await fetchFromMassivePolygon(symbol, polygonApiKey);
  }

  // Fallback or supplement with Finnhub if Massive key is absent, rate-limited, or returned < 6 items
  if (finnhubApiKey && massiveItems.length < 6) {
    finnhubItems = await fetchFromFinnhub(symbol, finnhubApiKey);
  }

  const seenHeadlines = new Set<string>();
  const combined: NormalizedFinnhubArticle[] = [];

  for (const item of [...massiveItems, ...finnhubItems]) {
    const key = item.headline.trim().toLowerCase();
    if (seenHeadlines.has(key)) continue;
    seenHeadlines.add(key);
    combined.push(item);
    if (combined.length >= 6) break;
  }

  if (combined.length === 0) {
    return {
      source: 'fallback',
      translatedByAi: false,
      symbol,
      updatedAt: new Date().toISOString(),
      reason: 'empty_results',
      items: [],
    };
  }

  const usedMassive = combined.some((i) => i.id.startsWith('massive-'));
  const usedFinnhub = combined.some((i) => i.id.startsWith('finnhub-'));
  const resolvedSource: NewsProviderSource =
    usedMassive && usedFinnhub
      ? 'hybrid'
      : usedMassive
        ? 'massive'
        : 'finnhub';

  let finalItems = combined;
  let aiPulse: LiveAiPulse | undefined;
  let translatedByAi = false;

  if (geminiApiKey) {
    const enriched = await enrichNewsWithGemini(
      symbol,
      combined,
      geminiApiKey,
      geminiModel,
    );
    finalItems = enriched.items;
    aiPulse = enriched.aiPulse;
    translatedByAi = enriched.translatedByAi;
  }

  const payload: NewsApiPayload = {
    source: resolvedSource,
    translatedByAi,
    symbol,
    updatedAt: new Date().toISOString(),
    aiPulse,
    items: finalItems,
  };

  // If Gemini translation failed transiently, cache briefly (2 min) so next load retries cleanly
  const ttlMs = geminiApiKey && !translatedByAi ? 2 * 60 * 1000 : CACHE_TTL_MS;
  memoryCache.set(cacheKey, {
    expiresAt: now + ttlMs,
    payload,
  });

  return payload;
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
    polygonApiKey: env?.POLYGON_API_KEY || env?.MASSIVE_API_KEY,
    finnhubApiKey: env?.FINNHUB_API_KEY,
    geminiApiKey: env?.GEMINI_API_KEY,
    geminiModel: env?.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    forceRefresh,
  });

  if (payload.source !== 'fallback') {
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=10800, stale-while-revalidate=3600',
    );
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }

  res.status(200).json(payload);
}
