import { useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  MapPin,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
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
      staggerChildren: 0.08,
      delayChildren: 0.03,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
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
    <div className="bg-architectural-grid min-h-[calc(100vh-68px)] pb-14">
      <div className="mx-auto max-w-[1380px] px-4 pt-5 sm:px-6 lg:px-10">
        {/* Top Breadcrumb + Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link
              to="/"
              className="transition-colors hover:text-slate-900"
            >
              หน้าแรก
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <Link
              to="/"
              className="transition-colors hover:text-slate-900"
            >
              หุ้น 7 นางฟ้า
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <span className="font-semibold text-slate-900">
              {stock.ticker} ({stock.name})
            </span>
          </nav>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับหน้าเลือกหุ้น
          </Link>
        </div>

        {/* Horizontal Quick Switcher Bar */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="inline-flex min-w-full items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-xs backdrop-blur-md sm:min-w-0">
            {ALL_STOCKS.map((item) => {
              const isActive = item.ticker === stock.ticker;
              return (
                <button
                  key={item.ticker}
                  type="button"
                  onClick={() => navigate(`/stock/${item.ticker}`)}
                  className={`relative flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeStockTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border bg-slate-50 shadow-2xs"
                      style={{
                        borderColor: `${item.brandColor}55`,
                        backgroundColor: `${item.brandColor}12`,
                      }}
                    />
                  )}
                  <img
                    src={item.logoPath}
                    alt={item.ticker}
                    className="relative z-10 h-4.5 w-4.5 object-contain"
                  />
                  <span className="relative z-10 font-display font-bold">
                    {item.ticker}
                  </span>
                  {item.hasUpdateToday && (
                    <span
                      className="relative z-10 h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: item.brandColor }}
                      title="อัปเดตวันนี้"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Staggered Detail Body (re-triggers cleanly on stock switch) */}
        <motion.div
          key={stock.ticker}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mt-5 space-y-6"
        >
          {/* Header Card */}
          <motion.section
            variants={itemVariants}
            className="card-editorial overflow-hidden rounded-3xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Company Identity & Key Fundamental Tags */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 shadow-xs">
                        <img
                          src={stock.logoPath}
                          alt={`${stock.name} logo`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            {stock.name}
                          </h1>
                          <span
                            className="rounded-full px-2.5 py-0.5 font-display text-xs font-bold"
                            style={{
                              backgroundColor: stock.brandColorSoft,
                              color:
                                stock.brandColor === '#555555'
                                  ? '#334155'
                                  : stock.brandColor,
                            }}
                          >
                            NASDAQ: {stock.ticker}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          {stock.thaiSubtitle}
                        </p>
                      </div>
                    </div>

                    {/* Price & Daily Change */}
                    <div className="text-left sm:text-right">
                      <p className="tabular-nums-financial font-display text-3xl font-extrabold text-slate-900">
                        ${stock.price.toFixed(2)}
                      </p>
                      <div
                        className={`tabular-nums-financial mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isPriceUp
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isPriceUp ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {isPriceUp ? '+' : ''}
                        {stock.change.toFixed(2)} ({isPriceUp ? '+' : ''}
                        {stock.changePercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>

                  {/* Key Information Tags */}
                  <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                      <p className="text-[11px] font-medium text-slate-400">
                        มูลค่าตลาด (Market Cap)
                      </p>
                      <p className="tabular-nums-financial mt-0.5 font-display text-sm font-bold text-slate-900">
                        {stock.marketCap}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                      <p className="text-[11px] font-medium text-slate-400">
                        P/E Ratio (TTM)
                      </p>
                      <p className="tabular-nums-financial mt-0.5 font-display text-sm font-bold text-slate-900">
                        {stock.peRatio}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                      <p className="text-[11px] font-medium text-slate-400">
                        อัตราปันผล (Dividend)
                      </p>
                      <p className="tabular-nums-financial mt-0.5 font-display text-sm font-bold text-slate-900">
                        {stock.dividendYield}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                      <p className="text-[11px] font-medium text-slate-400">
                        กลุ่มธุรกิจ (Sector)
                      </p>
                      <p className="mt-0.5 truncate font-display text-xs font-bold text-slate-800">
                        {stock.sector}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Architectural Headquarters Banner */}
              <div className="relative min-h-[220px] overflow-hidden bg-slate-100 lg:col-span-5 lg:min-h-[260px]">
                <img
                  src={stock.hqImage}
                  alt={`${stock.hqName} — ${stock.hqLocation}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-2">
                  <div className="rounded-2xl border border-white/25 bg-slate-950/55 px-3.5 py-2 text-white backdrop-blur-md">
                    <p className="font-display text-xs font-bold tracking-tight">
                      {stock.hqName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-200">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {stock.hqLocation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Main 2-Column Content (Left ~70% / Right ~30%) */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Column (8 cols) */}
            <div className="flex flex-col gap-6 lg:col-span-8">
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

            {/* Right Sidebar Column (4 cols) */}
            <motion.div variants={itemVariants} className="lg:col-span-4">
              <StockSidebar stock={stock} />
            </motion.div>
          </div>

          {/* Mandatory Compliance Disclaimer Footer */}
          <motion.footer
            variants={itemVariants}
            className="flex flex-col items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white/90 px-6 py-4 text-center shadow-2xs sm:flex-row sm:text-left"
          >
            <div className="flex items-center gap-2.5 text-slate-600">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-amber-600" />
              <p className="text-xs font-medium leading-relaxed text-slate-700">
                ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำหรือชี้นำการลงทุนแต่อย่างใด
              </p>
            </div>
            <span className="shrink-0 text-[11px] text-slate-400">
              MAG 7 THAI • Phase 1 Prototype (Mock Data)
            </span>
          </motion.footer>
        </motion.div>
      </div>
    </div>
  );
}
