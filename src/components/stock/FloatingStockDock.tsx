import { useEffect, useState, type RefObject } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_STOCKS } from '../../data/stocks';
import type { StockProfile, StockTicker } from '../../types/stock';
import {
  getDisplayAccent,
  LOGO_3D_MAP,
  MOTION_EASE,
  STOCK_SECTIONS,
  type StockSectionId,
} from './stockTheme';

interface FloatingStockDockProps {
  stock: StockProfile;
  activeSection: StockSectionId;
  onSelectSection: (section: StockSectionId) => void;
  onSwitchStock: (ticker: StockTicker, dir: number) => void;
  /** When embedded below the Statue Hero, only appear once scrolled past this container's hero */
  scrollAnchorRef?: RefObject<HTMLElement | null>;
  onBackToTop?: () => void;
}

/**
 * Sleek bottom glassmorphic floating pill that appears smoothly once the reader scrolls
 * past the Exhibition Hero cover, offering instant 1-click stock switching & chapter jumping.
 */
export function FloatingStockDock({
  stock,
  activeSection,
  onSelectSection,
  onSwitchStock,
  scrollAnchorRef,
  onBackToTop,
}: FloatingStockDockProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (scrollAnchorRef?.current) {
        const rect = scrollAnchorRef.current.getBoundingClientRect();
        // Appear once the user has scrolled into the embedded showcase & past its hero band
        setVisible(rect.top < -window.innerHeight * 0.55);
      } else {
        setVisible(window.scrollY > window.innerHeight * 0.72);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollAnchorRef]);

  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];
  const accent = getDisplayAccent(stock);

  const showDock = visible && activeSection !== 'news';

  const handleTopClick = () => {
    if (onBackToTop) {
      onBackToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {showDock && (
        <motion.div
          key="floating-stock-dock"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.3, ease: MOTION_EASE }}
          className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-3"
        >
          <nav
            aria-label="แถบนำทางด่วน"
            className="pointer-events-auto flex max-w-full items-center gap-1.5 rounded-full border border-neutral-200/85 bg-white/88 px-2 py-1.5 shadow-[0_14px_38px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:gap-2 sm:px-2.5"
          >
            {/* Compact Stock Switcher */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label={`ก่อนหน้า (${prevTicker})`}
                onClick={() => onSwitchStock(prevTicker, -1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={handleTopClick}
                title={scrollAnchorRef ? 'กลับขึ้นหน้าเทพีด้านบน' : 'กลับขึ้นปกด้านบน'}
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-1.5 py-0.5 transition-colors hover:bg-neutral-100"
              >
                <img
                  src={LOGO_3D_MAP[stock.ticker]}
                  alt={stock.ticker}
                  className="h-5 w-5 object-contain"
                />
                <span className="font-display text-xs font-extrabold tracking-tight text-neutral-900">
                  {stock.ticker}
                </span>
              </button>

              <button
                type="button"
                aria-label={`ถัดไป (${nextTicker})`}
                onClick={() => onSwitchStock(nextTicker, 1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <span aria-hidden="true" className="h-4 w-px bg-neutral-200" />

            {/* Chapter Scroll-Spy Pills */}
            <LayoutGroup id="floating-dock-sections">
              <div className="flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STOCK_SECTIONS.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => onSelectSection(sec.id)}
                      className={`relative shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors sm:px-3 ${
                        isActive
                          ? 'text-neutral-950'
                          : 'text-neutral-500 hover:text-neutral-950'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeSectionIndicator"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full border border-neutral-200/90 bg-[#F7F7F6]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full transition-opacity"
                          style={{
                            backgroundColor: accent,
                            opacity: isActive ? 1 : 0.25,
                          }}
                        />
                        <span className="tabular-nums-financial text-[10px] opacity-70">
                          {sec.number}
                        </span>
                        <span className="hidden sm:inline">
                          {sec.shortLabel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
