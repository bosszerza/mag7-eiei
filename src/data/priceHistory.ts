import type { StockProfile } from '../types/stock';

export type PriceRange = '1M' | '6M' | '1Y';

export interface PricePoint {
  dateLabel: string;
  axisLabel: string;
  price: number;
}

const THAI_MONTHS_SHORT = [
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

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates a deterministic simulated daily price curve (approx. 1 year)
 * bounded within the stock's real 52-week range and ending exactly at stock.price.
 */
function buildFullYearSeries(stock: StockProfile): PricePoint[] {
  const totalPoints = 96; // smooth yet lightweight for SVG rendering
  const rand = createPrng(hashSeed(`${stock.ticker}-2026`));

  const { week52Low, week52High } = stock.marketData;
  const targetEnd = stock.price;
  const span = Math.max(1, week52High - week52Low);

  // Anchor start price realistically relative to 52-week range
  const startBias = stock.changePercent >= 0 ? 0.28 : 0.62;
  const startPrice = week52Low + span * (startBias + (rand() - 0.5) * 0.14);

  // Build Brownian bridge from startPrice -> targetEnd with realistic swings
  const raw: number[] = new Array(totalPoints);
  raw[0] = 0;
  for (let i = 1; i < totalPoints; i++) {
    const wave = Math.sin(i * 0.34 + rand() * 0.4) * 0.35;
    const step = (rand() - 0.48) * 1.15 + wave * 0.4;
    raw[i] = raw[i - 1] + step;
  }

  // Normalize Brownian bridge so it starts at 0 and ends at 0
  const endDrift = raw[totalPoints - 1];
  const bridged = raw.map((v, i) => v - (endDrift * i) / (totalPoints - 1));
  const maxAbs = Math.max(1, ...bridged.map((v) => Math.abs(v)));

  const endDate = new Date(2026, 11, 22); // 22 ธ.ค. 2026
  const points: PricePoint[] = [];

  for (let i = 0; i < totalPoints; i++) {
    const t = i / (totalPoints - 1);
    const linear = startPrice + (targetEnd - startPrice) * t;
    const noiseAmp = span * 0.22;
    let value = linear + (bridged[i] / maxAbs) * noiseAmp;

    // Softly clamp inside 52-week range while guaranteeing exact final price
    if (i === totalPoints - 1) {
      value = targetEnd;
    } else {
      value = Math.min(week52High * 0.995, Math.max(week52Low * 1.005, value));
    }

    const daysBack = Math.round((1 - t) * 360);
    const dt = new Date(endDate);
    dt.setDate(endDate.getDate() - daysBack);

    const day = dt.getDate();
    const month = THAI_MONTHS_SHORT[dt.getMonth()];
    points.push({
      dateLabel: `${day} ${month}`,
      axisLabel: month,
      price: Number(value.toFixed(2)),
    });
  }

  return points;
}

const seriesCache = new Map<string, PricePoint[]>();

export function getPriceHistory(
  stock: StockProfile,
  range: PriceRange,
): PricePoint[] {
  let full = seriesCache.get(stock.ticker);
  if (!full) {
    full = buildFullYearSeries(stock);
    seriesCache.set(stock.ticker, full);
  }

  if (range === '1M') {
    const slice = full.slice(-14);
    return slice.map((pt, idx) => ({
      ...pt,
      axisLabel: idx % 3 === 0 || idx === slice.length - 1 ? pt.dateLabel : '',
    }));
  }

  if (range === '6M') {
    const slice = full.slice(-48);
    let prevMonth = '';
    return slice.map((pt) => {
      const show = pt.axisLabel !== prevMonth;
      prevMonth = pt.axisLabel;
      return { ...pt, axisLabel: show ? pt.axisLabel : '' };
    });
  }

  // 1Y: show every second month to keep X-axis clean and airy
  let lastShownMonth = '';
  let monthCounter = 0;
  return full.map((pt) => {
    if (pt.axisLabel !== lastShownMonth) {
      lastShownMonth = pt.axisLabel;
      monthCounter += 1;
      return { ...pt, axisLabel: monthCounter % 2 === 1 ? pt.axisLabel : '' };
    }
    return { ...pt, axisLabel: '' };
  });
}
