import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useScroll } from 'framer-motion';
import { ALL_STOCKS, STOCKS_DATA } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { useStockNews } from '../hooks/useStockNews';
import { ExhibitionHero } from '../components/stock/ExhibitionHero';
import { AiBriefCurtain } from '../components/stock/AiBriefCurtain';
import { GalleryNewsScroll } from '../components/stock/GalleryNewsScroll';
import { EditorialContextSection } from '../components/stock/EditorialContextSection';
import { NextStockCurtain } from '../components/stock/NextStockCurtain';
import { FloatingStockDock } from '../components/stock/FloatingStockDock';
import {
  preloadStockLogos,
  type StockSectionId,
} from '../components/stock/stockTheme';

function hashToAnchorId(hash: string): {
  anchorId: string;
  section: StockSectionId;
} | null {
  const clean = hash.replace('#', '').toLowerCase();
  if (clean === 'brief' || clean === 'ai-news') {
    return { anchorId: 'brief', section: 'brief' };
  }
  if (clean === 'news') {
    return { anchorId: 'news', section: 'news' };
  }
  if (clean === 'context') {
    return { anchorId: 'context', section: 'context' };
  }
  if (clean === 'events' || clean === 'catalysts') {
    return { anchorId: 'events', section: 'context' };
  }
  if (clean === 'revenue-mix' || clean === 'revenue') {
    return { anchorId: 'revenue', section: 'context' };
  }
  if (clean === 'financials' || clean === 'financial-metrics') {
    return { anchorId: 'financials', section: 'context' };
  }
  return null;
}

export function StockDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const normalizedTicker = (ticker?.toUpperCase() ?? '') as StockTicker;
  const stock = STOCKS_DATA[normalizedTicker];

  if (!stock) {
    return <Navigate to="/" replace />;
  }

  return <StockExhibitionPage stock={stock} />;
}

interface StockExhibitionPageProps {
  stock: StockProfile;
}

function StockExhibitionPage({ stock }: StockExhibitionPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const briefRef = useRef<HTMLElement>(null);
  const scrollLockUntilRef = useRef<number>(0);

  const [activeSection, setActiveSection] = useState<StockSectionId>(
    () => hashToAnchorId(location.hash)?.section ?? 'brief',
  );

  // Single shared live/fallback news + AI pulse hook (Finnhub / Massive / Gemini AI)
  const news = useStockNews(stock);

  // Hero Zoom & Curtain scroll progress driven by Section 2 (#brief) gliding over sticky Hero
  const { scrollYProgress: curtainProgress } = useScroll({
    target: briefRef,
    offset: ['start end', 'start start'],
  });

  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];
  const nextStock =
    ALL_STOCKS[(currentIndex + 1) % ALL_STOCKS.length] ?? ALL_STOCKS[0];

  // Preload all 7 3D WebP logos once so switching never flashes white
  useEffect(() => {
    preloadStockLogos();
  }, []);

  // Scroll cleanly to top on fresh navigation into a stock (unless a hash target is requested)
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [stock.ticker, location.hash]);

  const handleSwitchStock = useCallback(
    (targetTicker: StockTicker, _dir: number) => {
      if (targetTicker === stock.ticker) return;
      setActiveSection('brief');
      scrollLockUntilRef.current = Date.now() + 750;
      navigate(`/stock/${targetTicker}`, { replace: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, stock.ticker],
  );

  // Keyboard ArrowLeft / ArrowRight switching between the 7 exhibitions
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

  const scrollToAnchor = useCallback(
    (anchorId: string, section: StockSectionId, smooth = true) => {
      setActiveSection(section);
      scrollLockUntilRef.current = Date.now() + (smooth ? 800 : 200);

      const targetEl = document.getElementById(anchorId);
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: smooth ? 'smooth' : 'auto',
          block: 'start',
        });
      }
    },
    [],
  );

  // Support Navbar hash links (#ai-news, #revenue-mix, #events, #financials, #brief, #news, #context)
  useEffect(() => {
    const mapped = hashToAnchorId(location.hash);
    if (!mapped) return;

    const timer = window.setTimeout(() => {
      scrollToAnchor(mapped.anchorId, mapped.section, true);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [location.hash, scrollToAnchor]);

  // Accurate top-down scroll-spy (handles tall sticky horizontal gallery reliably)
  useEffect(() => {
    const updateActiveFromScroll = () => {
      if (Date.now() < scrollLockUntilRef.current) return;

      const probeLine = 220;
      const contextEl = document.getElementById('context');
      const newsEl = document.getElementById('news');

      if (contextEl && contextEl.getBoundingClientRect().top <= probeLine) {
        setActiveSection('context');
      } else if (newsEl && newsEl.getBoundingClientRect().top <= probeLine) {
        setActiveSection('news');
      } else {
        setActiveSection('brief');
      }
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveFromScroll);
  }, [stock.ticker]);

  const handleSelectSection = useCallback(
    (section: StockSectionId) => {
      if (location.hash) {
        navigate(`/stock/${stock.ticker}`, { replace: true });
      }
      scrollToAnchor(section, section, true);
    },
    [location.hash, navigate, scrollToAnchor, stock.ticker],
  );

  return (
    <div className="min-h-[calc(100dvh-69px)] bg-white text-neutral-900">
      {/* Curtain Stage: Sticky Hero (z-10) overlapped cleanly by Section 2 Brief Sheet (z-20) */}
      <div className="relative">
        {/* Section 1: Full-Screen "Solo Exhibition: Gallery Arch & Sunlight" Hero */}
        <ExhibitionHero
          stock={stock}
          curtainProgress={curtainProgress}
          onSwitchStock={handleSwitchStock}
          onScrollToBrief={() => handleSelectSection('brief')}
        />

        {/* Section 2: AI Editorial Brief Curtain (#brief) */}
        <AiBriefCurtain ref={briefRef} stock={stock} news={news} />
      </div>

      {/* Section 3: "Gallery Horizontal Scroll" — ข่าวเด่นประจำวัน (#news) */}
      <GalleryNewsScroll stock={stock} news={news} />

      {/* Section 4: Context & Fundamentals — Marble Hairline Editorial (#context) */}
      <EditorialContextSection stock={stock} />

      {/* Section 5: Next Exhibition Footer */}
      <NextStockCurtain
        nextStock={nextStock}
        onSelectNext={(ticker) => handleSwitchStock(ticker, 1)}
      />

      {/* Minimal Light Floating Navigation Pill (appears cleanly after scrolling past Hero) */}
      <FloatingStockDock
        stock={stock}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onSwitchStock={handleSwitchStock}
      />
    </div>
  );
}
