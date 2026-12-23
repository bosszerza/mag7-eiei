import type { StockProfile } from '../../types/stock';

interface KeyStatsRowProps {
  stock: StockProfile;
}

export function KeyStatsRow({ stock }: KeyStatsRowProps) {
  const stats = [
    { label: 'Market Cap', value: stock.marketCap },
    { label: 'P/E Ratio', value: stock.peRatio },
    { label: 'Revenue Growth', value: stock.financials.totalRevenueYoY },
  ];

  return (
    <section aria-label="สถิติการเงินสำคัญ" className="border-t border-slate-200/70 py-6">
      <h2 className="font-display text-sm font-bold tracking-tight text-slate-900">
        สถิติการเงินสำคัญ
      </h2>
      <div className="mt-4 grid grid-cols-3 gap-4 sm:gap-8">
        {stats.map((item) => (
          <div key={item.label}>
            <p className="text-xs font-medium text-slate-400">{item.label}</p>
            <p className="tabular-nums-financial font-display mt-1 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
