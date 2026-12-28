export type StockTicker = 'NVDA' | 'AAPL' | 'MSFT' | 'GOOGL' | 'AMZN' | 'META' | 'TSLA';

export type SentimentType = 'bullish' | 'caution';

export type MarketPulseTone = 'positive' | 'caution' | 'pressure';

export interface StockMarketImpact {
  sp500Weight: number;       // Percentage of S&P 500 index (e.g. 6.8)
  nasdaq100Weight: number;   // Percentage of Nasdaq-100 index (e.g. 8.6)
  pulseSummary: string;      // 2-3 line Thai editorial daily brief
  impactTags: string[];      // Short US market impact tags
  sentimentTone: MarketPulseTone;
  sentimentLabel: string;    // e.g. 'เชิงบวก' | 'เฝ้าระวัง' | 'แรงกดดัน'
}

export type SegmentVisualType =
  | 'ai-gpu'
  | 'gaming-gpu'
  | 'auto-chip'
  | 'viz-chip'
  | 'iphone'
  | 'services'
  | 'mac'
  | 'wearables'
  | 'ipad'
  | 'azure-cloud'
  | 'productivity'
  | 'windows-gaming'
  | 'google-search'
  | 'youtube'
  | 'google-cloud'
  | 'google-network'
  | 'ecommerce'
  | 'aws'
  | 'ads'
  | 'prime'
  | 'meta-apps'
  | 'reality-labs'
  | 'ev-auto'
  | 'energy-storage'
  | 'tesla-services';

export interface RevenueSegment {
  name: string;
  thaiName: string;
  share: number;
  revenueB: number;
  yoyGrowth: string;
  color: string;
  description: string;
  visualType: SegmentVisualType;
}

export interface QuarterlyMetricPoint {
  quarter: string;
  revenue: number;      // USD Billion
  netIncome: number;    // USD Billion
  grossMargin: number;  // Percentage
  eps: number;          // USD
}

export interface AiNewsItem {
  id: string;
  title: string;
  date: string;
  source: string;
  sourceUrl?: string;
  image: string;
  sentiment: SentimentType;
  affectedSegment: string;
  aiSummary: string;
  keyTakeaway: string;
}

export interface UpcomingEvent {
  id: string;
  date: string;
  dayShort: string;
  monthShort: string;
  title: string;
  description: string;
  isCritical?: boolean;
  category: string;
}

export interface AnalystConsensus {
  buy: number;   // %
  hold: number;  // %
  sell: number;  // %
  totalAnalysts: number;
  avgTargetPrice: number;
  highTarget: number;
  lowTarget: number;
  upsidePercent: number;
}

export interface MarketData {
  week52Low: number;
  week52High: number;
  volume: string;
  avgVolume: string;
  beta: number;
  dayLow: number;
  dayHigh: number;
  openPrice: number;
}

export interface StockProfile {
  ticker: StockTicker;
  name: string;
  shortName: string;
  thaiSubtitle: string;
  sector: string;
  brandColor: string;
  brandColorSoft: string;
  logoPath: string;
  hqImage: string;
  hqName: string;
  hqLocation: string;
  hasUpdateToday: boolean;
  dailySentiment: 'positive' | 'caution';
  dailyStatusLabel: string;
  hoverTeaser: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: string;
  peRatio: string;
  dividendYield: string;
  businessSummary: string;
  revenueMix: RevenueSegment[];
  revenueHighlightTitle: string;
  revenueHighlightBody: string;
  financials: {
    latestPeriod: string;
    totalRevenue: string;
    totalRevenueYoY: string;
    netIncome: string;
    netIncomeYoY: string;
    grossMarginLabel: string;
    grossMargin: string;
    grossMarginDelta: string;
    eps: string;
    epsYoY: string;
    quarters: QuarterlyMetricPoint[];
  };
  aiNews: AiNewsItem[];
  events: UpcomingEvent[];
  analystConsensus: AnalystConsensus;
  marketData: MarketData;
  marketImpact?: StockMarketImpact;
}
