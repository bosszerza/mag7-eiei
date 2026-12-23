import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { StockProfile } from '../../types/stock';
import { getPriceHistory, type PriceRange } from '../../data/priceHistory';
import { getDisplayAccent } from './StockHeroPanel';

const RANGES: PriceRange[] = ['1M', '6M', '1Y'];
const PAD = { top: 14, right: 56, bottom: 26, left: 6 };
const CHART_H = 228;

/** Builds a smooth Catmull-Rom / monotone-like cubic Bezier SVG path */
function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

interface PriceTrendChartProps {
  stock: StockProfile;
}

/**
 * Pure SVG interactive price trend chart adapted from 21st.dev's Portfolio Chart:
 * monotone curve, period baseline guide, live hover crosshair scrubbing, and zero Recharts overhead.
 */
export function PriceTrendChart({ stock }: PriceTrendChartProps) {
  const [range, setRange] = useState<PriceRange>('1Y');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  const accent = getDisplayAccent(stock);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setWidth(Math.round(w));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(() => getPriceHistory(stock, range), [stock, range]);

  const { points, yTicks, baseLineY, minVal, maxVal } = useMemo(() => {
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const pad = Math.max(1, (max - min) * 0.14);
    const lo = Math.floor(min - pad);
    const hi = Math.ceil(max + pad);

    const plotW = Math.max(120, width - PAD.left - PAD.right);
    const plotH = CHART_H - PAD.top - PAD.bottom;

    const mapped = data.map((d, idx) => {
      const x =
        PAD.left + (data.length <= 1 ? 0 : (idx / (data.length - 1)) * plotW);
      const y =
        PAD.top + (1 - (d.price - lo) / Math.max(1, hi - lo)) * plotH;
      return { ...d, x, y };
    });

    const ticks = [0, 0.33, 0.67, 1].map((r) => {
      const val = lo + (hi - lo) * r;
      const y = PAD.top + (1 - r) * plotH;
      return { val: Math.round(val), y };
    });

    const startY = mapped[0]?.y ?? PAD.top + plotH * 0.5;
    return {
      points: mapped,
      yTicks: ticks,
      baseLineY: startY,
      minVal: lo,
      maxVal: hi,
    };
  }, [data, width]);

  const linePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const bottomY = CHART_H - PAD.bottom;
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L${last.x.toFixed(1)},${bottomY} L${first.x.toFixed(1)},${bottomY} Z`;
  }, [linePath, points]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (points.length === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const plotW = Math.max(1, width - PAD.left - PAD.right);
      const ratio = Math.max(0, Math.min(1, (relX - PAD.left) / plotW));
      const idx = Math.round(ratio * (points.length - 1));
      setHoverIdx(idx);
    },
    [points.length, width],
  );

  const activePoint =
    hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];
  const startPrice = points[0]?.price ?? stock.price;
  const periodChangePct =
    startPrice > 0 && activePoint
      ? ((activePoint.price - startPrice) / startPrice) * 100
      : 0;
  const isPeriodUp = periodChangePct >= 0;

  const gradId = `svg-trend-${stock.ticker}`;
  const plotRight = width - PAD.right;

  return (
    <section
      aria-label="แนวโน้มราคาหุ้น"
      className="border-t border-slate-200/70 py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
            แนวโน้มราคาหุ้น ({stock.ticker})
          </h2>

          {activePoint && (
            <span className="tabular-nums-financial text-xs font-semibold text-slate-700">
              ${activePoint.price.toFixed(2)}{' '}
              <span
                className={isPeriodUp ? 'text-emerald-600' : 'text-rose-600'}
              >
                ({isPeriodUp ? '+' : ''}
                {periodChangePct.toFixed(1)}%)
              </span>
              {hoverIdx !== null && (
                <span className="ml-1.5 font-normal text-slate-400">
                  · {activePoint.dateLabel}
                </span>
              )}
            </span>
          )}

          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
            ข้อมูลจำลอง
          </span>
        </div>

        {/* Clean Minimal Range Selector */}
        <div className="flex items-center gap-1">
          {RANGES.map((r) => {
            const isSelected = r === range;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setHoverIdx(null);
                  setRange(r);
                }}
                className={`tabular-nums-financial cursor-pointer px-2.5 py-1 text-xs transition-colors ${
                  isSelected
                    ? 'border-b-2 border-slate-900 font-bold text-slate-950'
                    : 'border-b-2 border-transparent font-medium text-slate-400 hover:text-slate-700'
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Pure SVG Chart */}
      <div ref={wrapRef} className="mt-4 w-full select-none">
        <svg
          width="100%"
          height={CHART_H}
          viewBox={`0 0 ${width} ${CHART_H}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          className="cursor-crosshair overflow-visible"
          role="img"
          aria-label={`กราฟราคา ${stock.ticker} ช่วง ${range} (${minVal} ถึง ${maxVal})`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
              <stop offset="85%" stopColor={accent} stopOpacity="0.02" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Right Price Labels */}
          {yTicks.map((t) => (
            <g key={t.val}>
              <line
                x1={PAD.left}
                x2={plotRight}
                y1={t.y}
                y2={t.y}
                stroke="#E2E8F0"
                strokeOpacity="0.7"
                strokeWidth="1"
              />
              <text
                x={plotRight + 8}
                y={t.y + 4}
                fontSize="11"
                fill="#94A3B8"
                className="tabular-nums-financial"
              >
                ${t.val}
              </text>
            </g>
          ))}

          {/* Period Start Baseline Reference */}
          <line
            x1={PAD.left}
            x2={plotRight}
            y1={baseLineY}
            y2={baseLineY}
            stroke="#94A3B8"
            strokeOpacity="0.35"
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Shaded Gradient Area */}
          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

          {/* Smooth Price Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={accent}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* X-Axis Month / Date Labels */}
          {points.map((pt, i) =>
            pt.axisLabel ? (
              <text
                key={`${i}-${pt.axisLabel}`}
                x={pt.x}
                y={CHART_H - 6}
                textAnchor="middle"
                fontSize="11"
                fill="#94A3B8"
              >
                {pt.axisLabel}
              </text>
            ) : null,
          )}

          {/* Crosshair & Active Dot */}
          {activePoint && (
            <g>
              {hoverIdx !== null && (
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={PAD.top}
                  y2={CHART_H - PAD.bottom}
                  stroke="#94A3B8"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="7"
                fill={accent}
                fillOpacity="0.16"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="4"
                fill={accent}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>
    </section>
  );
}
