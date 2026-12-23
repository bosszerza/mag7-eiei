import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { StockProfile } from '../types/stock';
import { LibertyHero } from '../components/LibertyHero';
import { CelestialOrrery } from '../components/CelestialOrrery';
import { EditorialMagazine } from '../components/EditorialMagazine';
import { KineticGalleryMobile } from '../components/KineticGalleryMobile';

type LayoutMode = 'gallery' | 'editorial' | 'orrery';

export function HomePage() {
  const [activeStock, setActiveStock] = useState<StockProfile | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('editorial');

  // Subtle gallery 3D mouse parallax (used in Orrery mode)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 65, damping: 24, mass: 0.75 });
  const smoothY = useSpring(pointerY, { stiffness: 65, damping: 24, mass: 0.75 });

  const stageX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const stageY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (layoutMode !== 'orrery') return;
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
      className="relative flex h-[calc(100dvh-69px)] items-center justify-center overflow-hidden"
      style={{
        background:
          layoutMode === 'editorial'
            ? '#FAF9F6'
            : 'linear-gradient(180deg, #F8F9FA 0%, #FFFFFF 55%, #F3F5F8 100%)',
      }}
    >
      {layoutMode === 'gallery' && (
        <KineticGalleryMobile
          activeStock={activeStock}
          onActiveStockChange={setActiveStock}
        />
      )}

      {layoutMode === 'editorial' && (
        <EditorialMagazine
          activeStock={activeStock}
          onActiveStockChange={setActiveStock}
        />
      )}

      {layoutMode === 'orrery' && (
        <>
          {/* Subtle Studio Radial Spotlight in Center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 56% 62% at 50% 48%, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.35) 55%, transparent 82%)',
            }}
          />

          {/* Subtle Architectural Horizon Floor Fade at Bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
            style={{
              background:
                'linear-gradient(to top, rgba(226, 232, 240, 0.38) 0%, rgba(241, 245, 249, 0.14) 45%, transparent 100%)',
            }}
          />

          {/* Celestial Orrery + Statue Stage */}
          <motion.div
            style={{ x: stageX, y: stageY }}
            className="relative flex h-full w-full max-w-[1440px] items-center justify-center"
          >
            {/* Centerpiece Statue (z-20, Torch Popover z-50) */}
            <LibertyHero activeStock={activeStock} occludeBackgroundColor="#FFFFFF" />

            {/* 3D Orbital Gold/Silver Rings + 7 Orbiting 3D Logos (z-10 back / z-25..30 front) */}
            <CelestialOrrery
              activeStock={activeStock}
              onActiveStockChange={setActiveStock}
            />
          </motion.div>

          {/* Subtle Bottom-Left Hint Pill in Orrery Mode */}
          <div className="pointer-events-none fixed bottom-4 left-5 z-40 hidden rounded-full border border-slate-200/60 bg-white/80 px-3.5 py-1.5 text-[11px] text-slate-500 backdrop-blur-md md:block">
            ชี้โลโก้เพื่อหยุดวงโคจรและดูพรีวิวข่าว AI • คลิกคบเพลิงเพื่อดูภาพรวมวันนี้
          </div>
        </>
      )}

      {/* Subtle Educational Disclaimer Pill (Bottom-Center on wide screens, non-overlapping) */}
      <div className="pointer-events-none fixed bottom-2.5 left-1/2 z-30 hidden -translate-x-1/2 rounded-full bg-white/70 px-3 py-0.5 text-[10px] text-slate-400 backdrop-blur-sm xl:block">
        ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน
      </div>

      {/* Temporary Bottom-Right 3-Mode Layout Switcher Pill */}
      <div
        role="group"
        aria-label="สลับรูปแบบหน้าแรก"
        className="fixed right-5 bottom-4 z-50 flex items-center gap-1 rounded-full border border-slate-200/85 bg-white/90 p-1 shadow-lg backdrop-blur-xl"
      >
        {(
          [
            { id: 'gallery', label: 'Gallery' },
            { id: 'editorial', label: 'Editorial' },
            { id: 'orrery', label: 'Orrery 3D' },
          ] as const
        ).map((mode) => {
          const isSelected = layoutMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setActiveStock(null);
                setLayoutMode(mode.id);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>
    </main>
  );
}
