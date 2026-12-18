import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';
import { ALL_STOCKS, STOCKS_DATA } from '../data/stocks';
import type { StockTicker } from '../types/stock';
import { RevenueMix } from '../components/RevenueMix';
import { FinancialMetrics } from '../components/FinancialMetrics';
import { AiNewsList } from '../components/AiNewsList';
import { StockSidebar } from '../components/StockSidebar';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.02,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 260,
      damping: 26,
    },
  },
};

export function StockDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const normalizedTicker = (ticker?.toUpperCase() ?? '') as StockTicker;
  const stock = STOCKS_DATA[normalizedTicker];

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 140);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [normalizedTicker, location.hash]);

  if (!stock) {
    return <Navigate to="/" replace />;
  }

  const isPriceUp = stock.change >= 0;

  return (
    <div className="bg-architectural-grid min-h-[calc(100vh-68px)] pb-12">
      <div className="mx-auto max-w-[1400px] px-4 pt-5 sm:px-6 lg:px-10">
        {/* Top Quick Switcher: Full-Width 7-Card Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {ALL_STOCKS.map((item) => {
            const isActive = item.ticker === stock.ticker;
            return (
              <button
                key={item.ticker}
                type="button"
                onClick={() => navigate(`/stock/${item.ticker}`)}
                className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border bg-white/95 px-3 py-2.5 text-left transition-all duration-200 ${
                  isActive
                    ? 'border-slate-900 shadow-[0_8px_22px_-8px_rgba(15,23,42,0.22)]'
                    : 'border-slate-200/80 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeStockCard"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-slate-900"
                    style={{
                      backgroundColor: `${item.brandColor}0D`,
                    }}
                  />
                )}
                <img
                  src={item.logoPath}
                  alt={item.ticker}
                  className="relative z-10 h-8 w-8 shrink-0 object-contain"
                />
                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-xs font-extrabold tracking-tight text-slate-900 sm:text-sm">
                      {item.ticker}
                    </span>
                    {item.hasUpdateToday && (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                        title="อัปเดตวันนี้"
                      />
                    )}
                  </div>
                  <p className="truncate text-[11px] font-medium text-slate-500">
                    {item.shortName}
                    {isActive ? ' (ACTIVE)' : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Staggered Detail Body (re-triggers cleanly on stock switch) */}
        <motion.div
          key={stock.ticker}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mt-5 space-y-5"
        >
          {/* Compact Horizontal Header Strip */}
          <motion.section
            variants={itemVariants}
            className="card-editorial rounded-3xl p-4 sm:p-5 lg:p-6"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Left (~70%): Logo + Title + Compact Inline Metadata Ribbon */}
              <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/80 p-2.5 shadow-2xs">
                  <img
                    src={stock.logoPath}
                    alt={`${stock.name} logo`}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-lg leading-snug font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                    {stock.name} ({stock.ticker}) - ข้อมูลพื้นฐาน &amp; ข่าววิเคราะห์ AI
                  </h1>

                  {/* Compact Inline Metadata Ribbon */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 sm:text-[13px]">
                    <span
                      className={`tabular-nums-financial inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-bold ${
                        isPriceUp
                          ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80'
                          : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200/80'
                      }`}
                    >
                      {isPriceUp ? (
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-rose-600" />
                      )}
                      NASDAQ: {stock.ticker} | ${stock.price.toFixed(2)} (
                      {isPriceUp ? '+' : ''}
                      {stock.changePercent.toFixed(2)}%)
                    </span>

                    <span className="tabular-nums-financial">
                      <strong className="font-semibold text-slate-800">Market Cap:</strong>{' '}
                      {stock.marketCap}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="tabular-nums-financial">
                      <strong className="font-semibold text-slate-800">P/E Ratio:</strong>{' '}
                      {stock.peRatio}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="tabular-nums-financial">
                      <strong className="font-semibold text-slate-800">Dividend:</strong>{' '}
                      {stock.dividendYield}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>
                      <strong className="font-semibold text-slate-800">กลุ่ม:</strong>{' '}
                      {stock.sector}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right (~30%): Sleek Panoramic Headquarters Banner */}
              <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-32 lg:w-[340px] xl:w-[370px]">
                <img
                  src={stock.hqImage}
                  alt={`${stock.hqName} — ${stock.hqLocation}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                <div className="absolute right-2.5 bottom-2.5 left-2.5">
                  <div className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    <MapPin className="h-3 w-3 shrink-0 text-amber-300" />
                    <span className="leading-tight">
                      สำนักงานใหญ่ {stock.hqName} • {stock.hqLocation}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* 2-Column Main Content */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Left 8 cols (~68-70%) */}
            <div className="flex flex-col gap-5 lg:col-span-8">
              <motion.div variants={itemVariants}>
                <RevenueMix stock={stock} />
              </motion.div>
              <motion.div variants={itemVariants}>
                <FinancialMetrics stock={stock} />
              </motion.div>
              <motion.div variants={itemVariants}>
                <AiNewsList stock={stock} />
              </motion.div>
            </div>

            {/* Right 4 cols (~30-32%) */}
            <motion.div variants={itemVariants} className="lg:col-span-4">
              <StockSidebar stock={stock} />
            </motion.div>
          </div>

          {/* Exact Disclaimer Footer */}
          <motion.footer
            variants={itemVariants}
            className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-slate-200/80 bg-white/90 px-6 py-4 text-center shadow-2xs"
          >
            <div className="flex items-center justify-center gap-2 text-slate-700">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs font-medium leading-relaxed">
                ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำหรือชี้นำการลงทุนแต่อย่างใด
              </p>
            </div>
            <span className="text-[11px] text-slate-400">
              MAG 7 THAI • อัปเดตข้อมูลล่าสุด {stock.financials.latestPeriod} (Phase 1 Mock Data)
            </span>
          </motion.footer>
        </motion.div>
      </div>
    </div>
  );
}
