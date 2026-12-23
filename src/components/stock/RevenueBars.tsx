import { ArrowRight } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { getDisplayAccent } from './StockHeroPanel';

interface RevenueBarsProps {
  stock: StockProfile;
  onViewDetail: () => void;
}

export function RevenueBars({ stock, onViewDetail }: RevenueBarsProps) {
  const accent = getDisplayAccent(stock);
  const topSegments = stock.revenueMix.slice(0, 3);

  return (
    <section aria-label="สัดส่วนรายได้" className="border-t border-slate-200/70 py-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
          สัดส่วนรายได้
        </h2>
        <button
          type="button"
          onClick={onViewDetail}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-900"
        >
          <span>ดูทั้งหมด</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {topSegments.map((seg, idx) => (
          <div key={seg.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700">
                {seg.name}{' '}
                <span className="text-slate-400">({seg.thaiName})</span>
              </span>
              <span className="tabular-nums-financial font-semibold text-slate-800">
                {seg.share}%{' '}
                <span className="font-normal text-slate-400">
                  (${seg.revenueB.toFixed(1)}B)
                </span>
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(2, seg.share)}%`,
                  backgroundColor: idx === 0 ? accent : seg.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
