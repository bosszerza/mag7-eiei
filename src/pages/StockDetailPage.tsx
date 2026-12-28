import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ALL_STOCKS, STOCKS_DATA } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { StockEditorialHero } from '../components/stock/StockEditorialHero';
import { NewsBriefSection } from '../components/stock/NewsBriefSection';
import { EventCalendar } from '../components/stock/EventCalendar';
import { RevenueMixBar } from '../components/stock/RevenueMixBar';
import { FinancialBentoGrid } from '../components/stock/FinancialBentoGrid';
import { NextStockCurtain } from '../components/stock/NextStockCurtain';
import { FloatingStockDock } from '../components/stock/FloatingStockDock';
import {
  MOTION_EASE,
  preloadStockLogos,
  STOCK_SECTIONS,
  type StockSectionId,
} from '../components/stock/stockTheme';

function hashToSection(hash: string): StockSectionId | null {
  const clean = hash.replace('#', '').toLowerCase();
  if (clean === 'ai-news' || clean === 'news') return 'news';
  if (clean === 'events' || clean === 'catalysts') return 'events';
  if (clean === 'revenue-mix' || clean === 'revenue') return 'revenue';
  if (clean === 'financials' || clean === 'financial-metrics') {
    return 'financials';
  }
  return null;
}

const chapterSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -18 : 18,
  }),
};

export function StockDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const normalizedTicker = (ticker?.toUpperCase() ?? '') as StockTicker;
  const stock = STOCKS_DATA[normalizedTicker];

  if (!stock) {
    return <Navigate to="/" replace />;
  }

  return <StockDetailMonograph stock={stock} />;
}

interface StockDetailMonographProps {
  stock: StockProfile;
}

function StockDetailMonograph({ stock }: StockDetailMonographProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const chaptersContainerRef = useRef<HTMLDivElement>(null);
  const scrollLockUntilRef = useRef<number>(0);

  const [activeSection, setActiveSection] = useState<StockSectionId>(
    () => hashToSection(location.hash) ?? 'news',
  );
  const [direction, setDirection] = useState<number>(1);

  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];
  const nextStock =
    ALL_STOCKS[(currentIndex + 1) % ALL_STOCKS.length] ?? ALL_STOCKS[0];

  // Preload all 7 3D WebP logos + 7 HQ photographs + keynote stage once
  useEffect(() => {
    preloadStockLogos();
  }, []);

  const handleSwitchStock = useCallback(
    (targetTicker: StockTicker, dir: number) => {
      if (targetTicker === stock.ticker) return;
      setDirection(dir);
      setActiveSection('news');
      scrollLockUntilRef.current = Date.now() + 700;
      navigate(`/stock/${targetTicker}`, { replace: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, stock.ticker],
  );

  // Keyboard ArrowLeft / ArrowRight switching between the 7 stocks
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        handleSwitchStock(prevTicker, -1);
      } else if (e.key === 'ArrowRight') {
        handleSwitchStock(nextTicker, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSwitchStock, nextTicker, prevTicker]);

  const scrollToSection = useCallback(
    (sectionId: StockSectionId, smooth = true) => {
      setActiveSection(sectionId);
      scrollLockUntilRef.current = Date.now() + (smooth ? 750 : 200);

      const scope = chaptersContainerRef.current?.querySelector(
        `[data-stock-scope="${stock.ticker}"]`,
      );
      const targetEl = scope?.querySelector<HTMLElement>(`#${sectionId}`);

      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: smooth ? 'smooth' : 'auto',
          block: 'start',
        });
      }
    },
    [stock.ticker],
  );

  // Support Navbar hash links (#ai-news, #revenue-mix, #events, #financials)
  useEffect(() => {
    const mapped = hashToSection(location.hash);
    if (!mapped) return;

    const timer = window.setTimeout(() => {
      scrollToSection(mapped, true);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash, scrollToSection]);

  // Scoped IntersectionObserver Scroll-Spy for FloatingStockDock
  useEffect(() => {
    const scope = chaptersContainerRef.current?.querySelector(
      `[data-stock-scope="${stock.ticker}"]`,
    );
    if (!scope) return;

    const sectionIds = STOCK_SECTIONS.map((s) => s.id);
    const elements = sectionIds
      .map((id) => scope.querySelector<HTMLElement>(`#${id}`))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibilityMap = new Map<StockSectionId, number>();

    const pickActiveSection = () => {
      if (Date.now() < scrollLockUntilRef.current) return;

      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSection('financials');
        return;
      }

      let bestId: StockSectionId | null = null;
      let bestScore = -1;

      for (const el of elements) {
        const id = el.id as StockSectionId;
        const ratio = visibilityMap.get(id) ?? 0;
        if (ratio > 0) {
          const rect = el.getBoundingClientRect();
          const distanceFromReadingLine = Math.abs(rect.top - 160);
          const score = ratio * 100 - distanceFromReadingLine * 0.08;
          if (score > bestScore) {
            bestScore = score;
            bestId = id;
          }
        }
      }

      if (bestId) {
        setActiveSection(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as StockSectionId;
          visibilityMap.set(
            id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }
        pickActiveSection();
      },
      {
        root: null,
        rootMargin: '-14% 0px -46% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      },
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollEdge = () => {
      if (Date.now() < scrollLockUntilRef.current) return;
      if (window.scrollY < 450) {
        setActiveSection('news');
      } else if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 80
      ) {
        setActiveSection('financials');
      }
    };

    window.addEventListener('scroll', handleScrollEdge, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollEdge);
    };
  }, [stock.ticker]);

  const handleSelectSection = useCallback(
    (section: StockSectionId) => {
      if (location.hash) {
        navigate(`/stock/${stock.ticker}`, { replace: true });
      }
      scrollToSection(section, true);
    },
    [location.hash, navigate, scrollToSection, stock.ticker],
  );

  return (
    <div className="min-h-[calc(100dvh-69px)] bg-white text-neutral-900">
      {/* Chapter 0: Full-Bleed Architectural Cover Hero */}
      <StockEditorialHero
        stock={stock}
        direction={direction}
        onSwitchStock={handleSwitchStock}
        onScrollToNews={() => handleSelectSection('news')}
      />

      {/* Editorial Monograph Story Chapters (Full-Width Breathing Room) */}
      <main
        ref={chaptersContainerRef}
        className="relative overflow-x-clip bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:px-10 lg:pt-24">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={stock.ticker}
              data-stock-scope={stock.ticker}
              custom={direction}
              variants={chapterSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: MOTION_EASE }}
              className="space-y-24 will-change-transform lg:space-y-32"
            >
              {/* Chapter 1: AI Pull-Quote & Magazine News Spread (#news) */}
              <NewsBriefSection stock={stock} />

              {/* Chapter 2: Obsidian Darkroom Keynote & Catalysts Interlude (#events) */}
              <EventCalendar stock={stock} />

              {/* Chapter 3: Interactive Visual Revenue Exhibit (#revenue) */}
              <RevenueMixBar stock={stock} />

              {/* Chapter 4: Swiss Typographic Financial Monograph (#financials) */}
              <FinancialBentoGrid stock={stock} />

              {/* Chapter 5: Full-Bleed Architectural Next Stock Curtain */}
              <NextStockCurtain
                nextStock={nextStock}
                onSelectNext={(ticker) => handleSwitchStock(ticker, 1)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Floating Minimal Stock & Chapter Dock (appears cleanly on scroll) */}
      <FloatingStockDock
        stock={stock}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onSwitchStock={handleSwitchStock}
      />
    </div>
  );
}
