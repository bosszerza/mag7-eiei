import { useCallback, useState } from 'react';
import { STOCKS_DATA } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { EditorialMagazine } from '../components/EditorialMagazine';
import { StockExhibitionView } from '../components/stock/StockExhibitionView';

export function HomePage() {
  const [hoveredStock, setHoveredStock] = useState<StockProfile | null>(null);
  // Locked stock whose monumental 3D typography stays showcased behind the Statue on click
  const [lockedHeroStock, setLockedHeroStock] = useState<StockProfile | null>(
    null,
  );
  // Active stock rendered in the inline Solo Exhibition below the Statue Hero
  const [selectedStock, setSelectedStock] = useState<StockProfile>(
    () => STOCKS_DATA.NVDA,
  );

  const scrollToShowcase = useCallback(() => {
    const el = document.getElementById('stock-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Clicking a 3D logo on the Statue Hero locks its giant 3D word right on the Hero (no auto-scroll)
  const handleSelectStockFromHero = useCallback((stock: StockProfile) => {
    setLockedHeroStock(stock);
    setSelectedStock(stock);
  }, []);

  // Switching stocks from inside the embedded exhibition updates both exhibition & hero lock
  const handleSwitchStockFromShowcase = useCallback(
    (ticker: StockTicker, _dir: number) => {
      const next = STOCKS_DATA[ticker];
      if (!next) return;
      setSelectedStock(next);
      setLockedHeroStock(next);
      window.requestAnimationFrame(() => {
        scrollToShowcase();
      });
    },
    [scrollToShowcase],
  );

  return (
    <div className="min-h-[calc(100dvh-69px)] bg-white">
      {/* Top Full-Viewport Statue of Liberty Hero (Editorial Mode Only) */}
      <section
        aria-label="หน้าแรกเทพีเสรีภาพ หุ้น 7 นางฟ้า"
        className="relative isolate z-10 flex h-[calc(100dvh-69px)] items-center justify-center overflow-hidden bg-[#FAF9F6]"
      >
        <EditorialMagazine
          activeStock={hoveredStock}
          onActiveStockChange={setHoveredStock}
          lockedStock={lockedHeroStock}
          selectedTicker={selectedStock.ticker}
          onSelectStock={handleSelectStockFromHero}
          onScrollToShowcase={scrollToShowcase}
        />
      </section>

      {/* Inline Solo Exhibition Showcase directly below the Statue Hero */}
      <StockExhibitionView
        stock={selectedStock}
        embedded
        onSwitchStock={handleSwitchStockFromShowcase}
      />
    </div>
  );
}
