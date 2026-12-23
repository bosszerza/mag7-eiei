import { useEffect, useMemo, useState } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import type { StockProfile } from '../../types/stock';
import { parseThaiShortDate } from '../../utils/thaiDate';
import { getDisplayAccent } from './StockHeroPanel';

interface EventCalendarProps {
  stock: StockProfile;
}

/**
 * Clean horizontal event timeline strip + crisp event detail card.
 * Designed to occupy the upper breathing space of the Overview tab cleanly.
 */
export function EventCalendar({ stock }: EventCalendarProps) {
  const sortedEvents = useMemo(() => {
    return [...stock.events].sort(
      (a, b) =>
        parseThaiShortDate(a.date).getTime() -
        parseThaiShortDate(b.date).getTime(),
    );
  }, [stock.events]);

  const [selectedId, setSelectedId] = useState<string>(
    sortedEvents[0]?.id ?? '',
  );

  useEffect(() => {
    setSelectedId(sortedEvents[0]?.id ?? '');
  }, [stock.ticker, sortedEvents]);

  const activeEvent =
    sortedEvents.find((ev) => ev.id === selectedId) ?? sortedEvents[0];

  if (!activeEvent) return null;

  const accent = getDisplayAccent(stock);

  return (
    <section aria-label="ปฏิทินและอีเวนต์สำคัญ" className="pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
            ปฏิทินและอีเวนต์สำคัญ
          </h2>
        </div>

        {/* Horizontal Date Timeline Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {sortedEvents.map((ev) => {
            const isSelected = ev.id === activeEvent.id;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedId(ev.id)}
                className={`tabular-nums-financial inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {ev.isCritical && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'bg-rose-400' : 'bg-rose-500'
                    }`}
                  />
                )}
                <span>
                  {ev.dayShort} {ev.monthShort}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Event Clean Detail Strip */}
      <div className="mt-3.5 flex items-start gap-4 rounded-2xl border border-slate-200/75 bg-[#FAF9F6]/70 px-4 py-3.5">
        {/* Minimal Calendar Date Block */}
        <div
          className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border bg-white text-center"
          style={{
            borderColor: activeEvent.isCritical ? '#FECDD3' : '#E2E8F0',
          }}
        >
          <span className="tabular-nums-financial font-display text-base leading-none font-extrabold text-slate-900">
            {activeEvent.dayShort}
          </span>
          <span
            className="mt-0.5 text-[10px] font-semibold"
            style={{
              color: activeEvent.isCritical ? '#E11D48' : accent,
            }}
          >
            {activeEvent.monthShort}
          </span>
        </div>

        {/* Event Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-sm font-bold text-slate-900">
              {activeEvent.title}
            </h3>
            {activeEvent.isCritical && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                <Sparkles className="h-2.5 w-2.5" />
                สำคัญมาก
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              {activeEvent.category}
            </span>
          </div>
          <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-slate-500">
            {activeEvent.description}
          </p>
        </div>
      </div>
    </section>
  );
}
