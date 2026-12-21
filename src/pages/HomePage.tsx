import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  LEFT_COLUMN_TICKERS,
  RIGHT_COLUMN_TICKERS,
  STOCKS_DATA,
} from '../data/stocks';
import type { StockProfile } from '../types/stock';
import { StockCard } from '../components/StockCard';
import { LibertyHero } from '../components/LibertyHero';

export function HomePage() {
  const [hoveredStock, setHoveredStock] = useState<StockProfile | null>(null);

  // Micro-interaction #5: 3-Layer Subtle 3D Parallax driven by gentle Spring Physics
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 24, mass: 0.7 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 24, mass: 0.7 });

  // Layer 1 (Deepest): Architectural Grid Background
  const gridX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const gridY = useTransform(smoothY, [-0.5, 0.5], [7, -7]);

  // Layer 2 (Middle): Dynamic Glow + Statue of Liberty
  const libertyX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const libertyY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);

  // Layer 3 (Foreground): The 7 Stock Cards
  const cardsX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const cardsY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <main
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[calc(100dvh-69px)] flex-col justify-between overflow-hidden bg-white lg:h-[calc(100dvh-69px)]"
    >
      {/* Layer 1: Parallax Architectural Grid Background */}
      <motion.div
        aria-hidden="true"
        style={{ x: gridX, y: gridY }}
        className="bg-architectural-grid pointer-events-none absolute -inset-8 opacity-95"
      />

      {/* Soft Radial Vignette to keep edges airy & pure white */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 78% at 50% 48%, transparent 38%, rgba(255,255,255,0.92) 100%)',
        }}
      />

      {/* Main 3-Column Hero Stage (Fits cleanly in 1 Desktop viewport 1280-1440px+) */}
      <section className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-center px-4 pt-0 pb-0 sm:px-8 lg:px-6">
        {/* Compact Mobile Subtitle (Desktop shows in Navbar) */}
        <div className="mb-4 text-center md:hidden">
          <h2 className="font-display text-xl font-bold text-slate-900">
            หุ้น 7 นางฟ้า (Magnificent Seven)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            แตะเลือกหุ้นเพื่อดูโครงสร้างรายได้และสรุปข่าว AI
          </p>
        </div>

        <div className="grid h-full grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(300px,365px)_1fr_minmax(300px,365px)] lg:gap-2">
          {/* Left Column: 3 Cards (NVDA, AAPL, MSFT) */}
          <motion.div
            style={{ x: cardsX, y: cardsY }}
            className="relative z-20 order-2 flex w-full flex-col gap-5 self-center lg:order-1 lg:pb-6"
          >
            {LEFT_COLUMN_TICKERS.map((ticker, idx) => {
              const stock = STOCKS_DATA[ticker];
              return (
                <StockCard
                  key={ticker}
                  stock={stock}
                  index={idx}
                  side="left"
                  isAnyHovered={hoveredStock !== null}
                  isHovered={hoveredStock?.ticker === ticker}
                  onHoverStart={setHoveredStock}
                  onHoverEnd={() => setHoveredStock(null)}
                />
              );
            })}
          </motion.div>

          {/* Center Column: Statue of Liberty Centered Cleanly with Round Marble Pedestal */}
          <motion.div
            style={{ x: libertyX, y: libertyY }}
            className="relative z-10 order-1 flex min-w-0 items-center justify-center overflow-visible lg:order-2 lg:self-center"
          >
            <LibertyHero activeStock={hoveredStock} />
          </motion.div>

          {/* Right Column: 4 Cards (GOOGL, AMZN, META, TSLA) */}
          <motion.div
            style={{ x: cardsX, y: cardsY }}
            className="relative z-20 order-3 flex w-full flex-col gap-4 self-center pb-6 lg:pb-6"
          >
            {RIGHT_COLUMN_TICKERS.map((ticker, idx) => {
              const stock = STOCKS_DATA[ticker];
              return (
                <StockCard
                  key={ticker}
                  stock={stock}
                  index={idx}
                  side="right"
                  compact
                  isAnyHovered={hoveredStock !== null}
                  isHovered={hoveredStock?.ticker === ticker}
                  onHoverStart={setHoveredStock}
                  onHoverEnd={() => setHoveredStock(null)}
                />
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Subtle Floating Disclaimer Pill on Bottom Corners (Non-intrusive over pedestal) */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1440px] px-4 pb-2.5 sm:px-8 lg:pointer-events-none lg:absolute lg:right-0 lg:bottom-2.5 lg:left-0 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-1 text-center text-[10px] text-slate-400 sm:flex-row">
          <span className="rounded-full bg-white/80 px-2.5 py-0.5 backdrop-blur-sm">
            ชี้การ์ดเพื่อดูพรีวิวข่าว AI • คลิกคบเพลิงเพื่อดูภาพรวมวันนี้
          </span>
          <span className="rounded-full bg-white/80 px-2.5 py-0.5 backdrop-blur-sm">
            ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน
          </span>
        </div>
      </div>
    </main>
  );
}
