import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ALL_STOCKS } from '../../data/stocks';
import { getPriceHistory } from '../../data/priceHistory';
import type { StockProfile, StockTicker } from '../../types/stock';

interface MarketWatchlistProps {
  onSelectTicker: (ticker: StockTicker) => void;
}

function MiniSparkline({ stock }: { stock: StockProfile }) {
  const path = useMemo(() => {
    const pts = getPriceHistory(stock, '1M').map((p) => p.price);
    const max = Math.max(...pts);
    const min = Math.min(...pts);
    return pts
      .map((val, idx) => {
        const x = 2 + (idx / Math.max(1, pts.length - 1)) * 68;
        const y = 3 + (1 - (val - min) / (max - min || 1)) * 20;
        return `${idx ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [stock]);

  const isPositive = stock.changePercent >= 0;

  return (
    <svg viewBox="0 0 72 26" className="h-6 w-[72px]" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={isPositive ? '#10B981' : '#F43F5E'}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Clean 7-stock Watchlist adapted from 21st.dev's Market Watchlist:
 * sortable by Ticker or % Change, featuring 1M Sparklines and click-to-open stock detail.
 */
export function MarketWatchlist({ onSelectTicker }: MarketWatchlistProps) {
  const [sortBy, setSortBy] = useState<'ticker' | 'change'>('change');
  const [descending, setDescending] = useState(true);

  const rows = useMemo(() => {
    return [...ALL_STOCKS].sort((a, b) => {
      const cmp =
        sortBy === 'change'
          ? a.changePercent - b.changePercent
          : a.ticker.localeCompare(b.ticker);
      return descending ? -cmp : cmp;
    });
  }, [sortBy, descending]);

  const toggleSort = (next: 'ticker' | 'change') => {
    if (sortBy === next) {
      setDescending((prev) => !prev);
    } else {
      setSortBy(next);
      setDescending(next === 'change');
    }
  };

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      {/* Sortable Header */}
      <div className="grid grid-cols-[minmax(0,1fr)_72px_84px] items-center border-b border-slate-100 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
        <button
          type="button"
          onClick={() => toggleSort('ticker')}
          className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-slate-700"
        >
          <span>หุ้น</span>
          {sortBy === 'ticker' &&
            (descending ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronUp className="h-3 w-3" />
            ))}
        </button>
        <span className="text-center">1M</span>
        <button
          type="button"
          onClick={() => toggleSort('change')}
          className="flex cursor-pointer items-center justify-end gap-1 transition-colors hover:text-slate-700"
        >
          <span>ราคา / %</span>
          {sortBy === 'change' &&
            (descending ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronUp className="h-3 w-3" />
            ))}
        </button>
      </div>

      {/* 7-Stock Rows */}
      <div className="divide-y divide-slate-100">
        {rows.map((stock) => {
          const isPositive = stock.changePercent >= 0;
          return (
            <button
              key={stock.ticker}
              type="button"
              onClick={() => onSelectTicker(stock.ticker)}
              className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_72px_84px] items-center px-3 py-2 text-left transition-colors hover:bg-slate-50/90"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3.5 w-[2px] shrink-0 rounded-full transition-opacity group-hover:opacity-100 opacity-70"
                  style={{
                    backgroundColor:
                      stock.ticker === 'MSFT' ? '#0F172A' : stock.brandColor,
                  }}
                />
                <img
                  src={stock.logoPath}
                  alt={stock.ticker}
                  className="h-4 w-4 shrink-0 object-contain"
                />
                <span className="min-w-0">
                  <span className="font-display block text-xs font-bold text-slate-900">
                    {stock.ticker}
                  </span>
                  <span className="block truncate text-[10px] text-slate-400">
                    {stock.shortName}
                  </span>
                </span>
              </span>

              <MiniSparkline stock={stock} />

              <span className="tabular-nums-financial text-right">
                <span className="block text-xs font-bold text-slate-900">
                  ${stock.price.toFixed(2)}
                </span>
                <span
                  className={`block text-[10px] font-semibold ${
                    isPositive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {stock.changePercent.toFixed(2)}%
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
