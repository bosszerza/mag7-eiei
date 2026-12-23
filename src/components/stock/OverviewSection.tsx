import { ArrowRight } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { EventCalendar } from './EventCalendar';
import { PriceTrendChart } from './PriceTrendChart';
import { RevenueBars } from './RevenueBars';
import { KeyStatsRow } from './KeyStatsRow';
import type { StockSectionId } from './StockHeroPanel';

interface OverviewSectionProps {
  stock: StockProfile;
  onNavigateSection: (section: StockSectionId) => void;
}

export function OverviewSection({
  stock,
  onNavigateSection,
}: OverviewSectionProps) {
  const topNews = stock.aiNews.slice(0, 2);

  return (
    <div>
      {/* 1. Top Event Calendar & Catalyst Box */}
      <EventCalendar stock={stock} />

      {/* 2. Price Trend Area Chart */}
      <PriceTrendChart stock={stock} />

      {/* 3. Revenue Breakdown Horizontal Bars */}
      <RevenueBars
        stock={stock}
        onViewDetail={() => onNavigateSection('revenue')}
      />

      {/* 4. 3 Key Financial Metrics */}
      <KeyStatsRow stock={stock} />

      {/* 5. Latest AI News (2 clean headlines) */}
      <section aria-label="ข่าว AI ล่าสุด" className="border-t border-slate-200/70 pt-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
            ข่าว AI ล่าสุด
          </h2>
          <button
            type="button"
            onClick={() => onNavigateSection('news')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-900"
          >
            <span>อ่านทั้งหมด</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <ul className="mt-3.5 space-y-2.5">
          {topNews.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onNavigateSection('news')}
                className="group flex w-full cursor-pointer items-start gap-2.5 text-left text-xs leading-relaxed text-slate-600 transition-colors hover:text-slate-950 sm:text-[13px]"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400 transition-colors group-hover:bg-slate-900" />
                <span className="line-clamp-1">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
