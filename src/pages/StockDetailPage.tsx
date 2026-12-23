import { useCallback, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { STOCKS_DATA } from '../data/stocks';
import type { StockTicker } from '../types/stock';
import { RevenueMix } from '../components/RevenueMix';
import { FinancialMetrics } from '../components/FinancialMetrics';
import { AiNewsList } from '../components/AiNewsList';
import {
  StockHeroPanel,
  type StockSectionId,
} from '../components/stock/StockHeroPanel';
import { OverviewSection } from '../components/stock/OverviewSection';
import { MarketInsightsPanel } from '../components/stock/MarketInsightsPanel';

function hashToSection(hash: string): StockSectionId | null {
  const clean = hash.replace('#', '').toLowerCase();
  if (clean === 'revenue-mix' || clean === 'revenue') return 'revenue';
  if (clean === 'financials' || clean === 'financial-metrics') return 'financials';
  if (clean === 'ai-news' || clean === 'news') return 'news';
  if (clean === 'overview') return 'overview';
  return null;
}

export function StockDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const normalizedTicker = (ticker?.toUpperCase() ?? '') as StockTicker;
  const stock = STOCKS_DATA[normalizedTicker];

  const [activeSection, setActiveSection] = useState<StockSectionId>(
    () => hashToSection(location.hash) ?? 'overview',
  );
  const [direction, setDirection] = useState<number>(1);

  // Sync section when user clicks Navbar hash links (#ai-news, #revenue-mix, etc.)
  useEffect(() => {
    const mapped = hashToSection(location.hash);
    if (mapped) {
      setActiveSection(mapped);
    }
  }, [location.hash]);

  // Reset scroll cleanly when switching stocks or tabs
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [normalizedTicker, activeSection]);

  const handleSwitchStock = useCallback(
    (targetTicker: StockTicker, dir: number) => {
      setDirection(dir);
      navigate(`/stock/${targetTicker}`, { replace: false });
    },
    [navigate],
  );

  const handleSectionChange = useCallback(
    (section: StockSectionId) => {
      setActiveSection(section);
      if (location.hash) {
        navigate(`/stock/${normalizedTicker}`, { replace: true });
      }
    },
    [location.hash, navigate, normalizedTicker],
  );

  if (!stock) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-[calc(100dvh-69px)] bg-white text-slate-900">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[minmax(320px,32%)_1fr]">
        {/* Left Sticky Identity & Navigation Panel */}
        <StockHeroPanel
          stock={stock}
          direction={direction}
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          onSwitchStock={handleSwitchStock}
        />

        {/* Right Clean Single-Section Content Canvas */}
        <main className="min-w-0 bg-white px-5 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-10">
          <div className="mx-auto max-w-[820px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${stock.ticker}-${activeSection}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="will-change-transform"
              >
                {activeSection === 'overview' && (
                  <OverviewSection
                    stock={stock}
                    onNavigateSection={handleSectionChange}
                  />
                )}

                {activeSection === 'revenue' && <RevenueMix stock={stock} />}

                {activeSection === 'financials' && (
                  <div>
                    <FinancialMetrics stock={stock} />
                    <MarketInsightsPanel stock={stock} />
                  </div>
                )}

                {activeSection === 'news' && <AiNewsList stock={stock} />}
              </motion.div>
            </AnimatePresence>

            {/* Mobile-only subtle 1-line disclaimer */}
            <p className="mt-10 border-t border-slate-100 pt-4 text-center text-[10.5px] text-slate-400 lg:hidden">
              ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
