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

  // Micro-interaction #5: 3-Layer Subtle 3D Parallax driven by Spring Physics
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 75, damping: 24, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 75, damping: 24, mass: 0.6 });

  // Layer 1 (Deepest): Architectural Grid Background
  const gridX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const gridY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  // Layer 2 (Middle): Dynamic Glow + Statue of Liberty
  const libertyX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const libertyY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  // Layer 3 (Foreground): The 7 Stock Cards
  const cardsX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const cardsY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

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
      className="relative flex min-h-[calc(100vh-68px)] flex-col justify-between overflow-hidden bg-white"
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
            'radial-gradient(ellipse 85% 75% at 50% 48%, transparent 35%, rgba(255,255,255,0.92) 100%)',
        }}
      />

      {/* Main 3-Column Hero Stage (Fits comfortably in 1 Desktop viewport 1280-1440px+) */}
      <section className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-10 lg:py-4">
        {/* Compact Mobile Subtitle (Desktop shows in Navbar) */}
        <div className="mb-4 text-center md:hidden">
          <h1 className="font-display text-xl font-bold text-slate-900">
            หุ้น 7 นางฟ้า (Magnificent Seven)
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            แตะเลือกหุ้นเพื่อดูโครงสร้างรายได้และสรุปข่าว AI
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: 3 Cards (NVDA, AAPL, MSFT) */}
          <motion.div
            style={{ x: cardsX, y: cardsY }}
            className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4"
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

          {/* Center Column: Statue of Liberty with Wings, Dynamic Glow, Particles & Interactive Torch */}
          <motion.div
            style={{ x: libertyX, y: libertyY }}
            className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4"
          >
            <LibertyHero activeStock={hoveredStock} />
          </motion.div>

          {/* Right Column: 4 Cards (GOOGL, AMZN, META, TSLA) */}
          <motion.div
            style={{ x: cardsX, y: cardsY }}
            className="order-3 flex flex-col gap-3.5 lg:col-span-4"
          >
            {RIGHT_COLUMN_TICKERS.map((ticker, idx) => {
              const stock = STOCKS_DATA[ticker];
              return (
                <StockCard
                  key={ticker}
                  stock={stock}
                  index={idx}
                  side="right"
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

      {/* Subtle Minimalist Footer Strip */}
      <footer className="relative z-10 border-t border-slate-100/90 bg-white/75 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-1.5 px-4 text-center text-[11px] text-slate-400 sm:flex-row sm:px-6 lg:px-10">
          <span>
            ชี้การ์ดเพื่อดูพรีวิวข่าว AI • คลิกคบเพลิงเทพีเสรีภาพเพื่อดูสรุปภาพรวม 7 นางฟ้าประจำวัน
          </span>
          <span className="text-slate-400">
            ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำหรือชี้นำการลงทุนแต่อย่างใด
          </span>
        </div>
      </footer>
    </main>
  );
}
