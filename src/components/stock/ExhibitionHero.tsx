import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ALL_STOCKS } from '../../data/stocks';
import type { StockProfile, StockTicker } from '../../types/stock';
import { RollingNumber } from './RollingNumber';
import {
  getDisplayAccent,
  hexToRgba,
  LOGO_3D_MAP,
  MOTION_EASE,
} from './stockTheme';

interface ExhibitionHeroProps {
  stock: StockProfile;
  curtainProgress: MotionValue<number>;
  onSwitchStock: (ticker: StockTicker, dir: number) => void;
  onScrollToBrief: () => void;
}

const COMPANY_DISPLAY_NAME: Record<StockTicker, string> = {
  NVDA: 'NVIDIA',
  AAPL: 'APPLE',
  MSFT: 'MICROSOFT',
  GOOGL: 'ALPHABET',
  AMZN: 'AMAZON',
  META: 'META',
  TSLA: 'TESLA',
};

/**
 * Optical vertical & scale calibration per 3D WebP logo bounding box so every single
 * sculpture perches solidly above the flat Carrara marble plinth surface (y = 51.3%).
 */
const PLINTH_LOGO_CALIBRATION: Record<
  StockTicker,
  { bottomPct: number; heightPct: number }
> = {
  NVDA: { bottomPct: 46.8, heightPct: 25.0 },
  AAPL: { bottomPct: 49.3, heightPct: 23.0 },
  MSFT: { bottomPct: 47.9, heightPct: 23.0 },
  GOOGL: { bottomPct: 48.4, heightPct: 22.8 },
  AMZN: { bottomPct: 47.6, heightPct: 22.8 },
  META: { bottomPct: 47.0, heightPct: 24.0 },
  TSLA: { bottomPct: 49.2, heightPct: 23.6 },
};

/**
 * Shared 16:9 Photorealistic Gallery Arch + Empty Marble Plinth Coordinate Canvas.
 * Because the backdrop image (1344x756) and the floating 3D logo / contact shadow /
 * dynamic brand caustic reflections share this exact 16:9 coordinate box, the sculpture
 * remains pixel-locked to the marble plinth top at every screen size and aspect ratio.
 */
function GalleryArchSculptureCanvas({
  stock,
  accent,
  reducedMotion,
  logoX,
  logoY,
  logoRotateX,
  logoRotateY,
  shadowX,
}: {
  stock: StockProfile;
  accent: string;
  reducedMotion: boolean;
  logoX: MotionValue<number>;
  logoY: MotionValue<number>;
  logoRotateX: MotionValue<number>;
  logoRotateY: MotionValue<number>;
  shadowX: MotionValue<number>;
}) {
  const cal = PLINTH_LOGO_CALIBRATION[stock.ticker];

  return (
    <div className="relative h-full w-full select-none">
      {/* Photorealistic 3D-Rendered Neoclassical White Gallery Room & Empty Carrara Marble Plinth */}
      <img
        src="/assets/gallery-arch-stage.jpg"
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="sync"
        className="h-full w-full object-cover"
      />

      {/* Seamless Left Edge Blend into #F9F9F9 Wall for Ultra-Wide Displays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[14%]"
        style={{
          background:
            'linear-gradient(90deg, #F9F9F9 0%, rgba(249,249,249,0) 100%)',
        }}
      />

      {/* Dynamic Soft Brand Ambient Bounce inside Recessed Arch Niche */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          background: `radial-gradient(ellipse 14% 26% at 72.7% 41%, ${hexToRgba(
            accent,
            0.13,
          )} 0%, ${hexToRgba(accent, 0.04)} 52%, transparent 78%)`,
        }}
        transition={{ duration: 0.65, ease: MOTION_EASE }}
        className="pointer-events-none absolute inset-0 mix-blend-multiply"
      />

      {/* Diagonal Translucent Glass Caustic Reflection Grazing Right Arch Pilaster & Wall */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          background: `linear-gradient(128deg, transparent 15%, ${hexToRgba(
            accent,
            0.22,
          )} 46%, ${hexToRgba(accent, 0.08)} 68%, transparent 90%)`,
        }}
        transition={{ duration: 0.65, ease: MOTION_EASE }}
        className="pointer-events-none absolute rounded-full blur-[16px] mix-blend-multiply"
        style={{
          left: '77.8%',
          top: '51.5%',
          width: '13.5%',
          height: '20%',
          transform: 'rotate(-16deg)',
        }}
      />

      {/* Subtle Brand Light Sheen Resting on Upper Marble Plinth Cap */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          background: `radial-gradient(ellipse at center, ${hexToRgba(
            accent,
            0.2,
          )} 0%, transparent 72%)`,
        }}
        transition={{ duration: 0.6, ease: MOTION_EASE }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[6px] mix-blend-multiply"
        style={{
          left: '72.7%',
          top: '51.8%',
          width: '10.8%',
          height: '3.6%',
        }}
      />

      {/* Soft Realistic Contact Shadow Resting Directly on Top of the Marble Abacus (y = 51.3%) */}
      <motion.div
        aria-hidden="true"
        style={{
          left: '72.7%',
          top: '51.3%',
          width: '10.6%',
          height: '2.2%',
          x: reducedMotion ? 0 : shadowX,
        }}
        animate={
          reducedMotion
            ? undefined
            : { scaleX: [1, 0.88, 1], opacity: [0.76, 0.5, 0.76] }
        }
        transition={{
          duration: 5.0,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[3px]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.34) 0%, rgba(15, 23, 42, 0.12) 55%, transparent 82%)',
          }}
        />
      </motion.div>

      {/* Floating 3D Stock Sculpture Perched Above the Carrara Marble Plinth (STRICTLY NO WINGS) */}
      <div
        className="pointer-events-none absolute -translate-x-1/2"
        style={{
          left: '72.7%',
          bottom: `${cal.bottomPct}%`,
          height: `${cal.heightPct}%`,
          aspectRatio: '1 / 1',
          perspective: '1000px',
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stock.ticker}
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.38, ease: MOTION_EASE }}
            className="flex h-full w-full items-center justify-center"
          >
            <motion.div
              style={{
                x: reducedMotion ? 0 : logoX,
                y: reducedMotion ? 0 : logoY,
                rotateX: reducedMotion ? 0 : logoRotateX,
                rotateY: reducedMotion ? 0 : logoRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="h-full w-full"
            >
              <motion.img
                src={LOGO_3D_MAP[stock.ticker]}
                alt={`${stock.name} 3D Logo`}
                draggable={false}
                decoding="sync"
                animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
                transition={{
                  duration: 5.0,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(15,23,42,0.22)] select-none"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Section 1 — Full-Screen "Solo Exhibition: Gallery Arch & Sunlight" Hero
 * Matches the photorealistic Neoclassical white plaster gallery room, Carrara marble plinth,
 * sculpted 3D white-on-white embossed serif title, subtle brand caustic reflection,
 * and clean floor-resting 7-stock dock with Hero Zoom & Curtain scroll choreography.
 */
export function ExhibitionHero({
  stock,
  curtainProgress,
  onSwitchStock,
}: ExhibitionHeroProps) {
  const touchStartX = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Subtle 3D mouse parallax on the floating logo above the marble plinth
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothX = useSpring(rawPointerX, { stiffness: 75, damping: 22, mass: 0.7 });
  const smoothY = useSpring(rawPointerY, { stiffness: 75, damping: 22, mass: 0.7 });

  const logoX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const logoY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);
  const logoRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const logoRotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const shadowX = useTransform(smoothX, [-0.5, 0.5], [6, -6]);

  // Hero Zoom & Curtain scroll choreography (driven by Section 2 sliding up)
  const heroScale = useTransform(curtainProgress, [0, 1], [1, 0.92]);
  const heroY = useTransform(curtainProgress, [0, 1], ['0%', '-6%']);
  const heroOpacity = useTransform(curtainProgress, [0, 1], [1, 0.35]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      rawPointerX.set(
        Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5)),
      );
      rawPointerY.set(
        Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5)),
      );
    },
    [rawPointerX, rawPointerY, reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    rawPointerX.set(0);
    rawPointerY.set(0);
  }, [rawPointerX, rawPointerY]);

  const stockOrder = ALL_STOCKS.map((s) => s.ticker);
  const currentIndex = stockOrder.indexOf(stock.ticker);
  const exhibitionNum = String(currentIndex + 1).padStart(2, '0');
  const prevTicker =
    stockOrder[(currentIndex - 1 + stockOrder.length) % stockOrder.length];
  const nextTicker = stockOrder[(currentIndex + 1) % stockOrder.length];

  const accent = getDisplayAccent(stock);
  const isPriceUp = stock.change >= 0;
  const sp500Weight = stock.marketImpact?.sp500Weight ?? 3.5;
  const displayName = COMPANY_DISPLAY_NAME[stock.ticker];

  // Tuned optical display font size so both 4-letter (META) & 9-letter (MICROSOFT) fill the left gallery wall cleanly
  const titleSizeClass =
    displayName.length >= 8
      ? 'text-[clamp(2.9rem,5.9vw,5.9rem)]'
      : 'text-[clamp(3.8rem,8.4vw,8.4rem)]';

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 52) return;
    if (delta > 0) {
      onSwitchStock(prevTicker, -1);
    } else {
      onSwitchStock(nextTicker, 1);
    }
  };

  return (
    <section
      aria-label={`นิทรรศการเดี่ยว ${stock.name}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="sticky top-[69px] z-10 h-[calc(100dvh-69px)] min-h-[600px] overflow-hidden bg-[#F9F9F9]"
    >
      {/* Animated Curtain Zoom Container */}
      <motion.div
        style={{
          scale: reducedMotion ? 1 : heroScale,
          y: reducedMotion ? 0 : heroY,
          opacity: reducedMotion ? 1 : heroOpacity,
          transformOrigin: 'center top',
        }}
        className="relative flex h-full w-full flex-col justify-between will-change-transform"
      >
        {/* ========================================================================= */}
        {/* DESKTOP (md+): Full-Bleed 16:9 Photorealistic Gallery Arch & Plinth Stage */}
        {/* ========================================================================= */}
        <div className="pointer-events-none absolute inset-0 hidden items-center justify-end overflow-hidden md:flex">
          <div
            className="relative aspect-[16/9] shrink-0"
            style={{
              width: 'max(100%, calc((100dvh - 69px) * 16 / 9))',
            }}
          >
            <GalleryArchSculptureCanvas
              stock={stock}
              accent={accent}
              reducedMotion={reducedMotion}
              logoX={logoX}
              logoY={logoY}
              logoRotateX={logoRotateX}
              logoRotateY={logoRotateY}
              shadowX={shadowX}
            />
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE (< md): Centered Arch & Plinth Crop (Pixel-Locked 16:9 Coordinate) */}
        {/* ========================================================================= */}
        <div className="relative z-10 flex w-full justify-center pt-2 md:hidden">
          <div className="relative aspect-[5/4] w-full max-w-[390px] overflow-hidden">
            <div
              className="absolute top-[54%] left-1/2 aspect-[16/9] h-[128%]"
              style={{ transform: 'translate(-72.7%, -50%)' }}
            >
              <GalleryArchSculptureCanvas
                stock={stock}
                accent={accent}
                reducedMotion={reducedMotion}
                logoX={logoX}
                logoY={logoY}
                logoRotateX={logoRotateX}
                logoRotateY={logoRotateY}
                shadowX={shadowX}
              />
            </div>
            {/* Soft radial edge fade into #F9F9F9 on mobile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
              style={{
                background:
                  'linear-gradient(180deg, rgba(249,249,249,0) 0%, #F9F9F9 100%)',
              }}
            />
          </div>
        </div>

        {/* ========================================================================= */}
        {/* LEFT SIDE: Sparse Neoclassical Editorial Info (Sculpted White 3D Serif)   */}
        {/* ========================================================================= */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1360px] flex-1 items-center px-6 pb-20 sm:px-10 md:pb-24 lg:px-16">
          <div className="w-full md:w-[54%] lg:w-[52%]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={stock.ticker}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.38, ease: MOTION_EASE }}
                className="flex flex-col items-center text-center md:items-start md:text-left"
              >
                {/* Curatorial Eyebrow Tag */}
                <p className="tabular-nums-financial text-[11px] font-medium tracking-[0.14em] text-neutral-500 uppercase sm:text-xs">
                  {exhibitionNum} / SEVEN ANGELS • {stock.name}
                </p>

                {/* Oversized 3D Sculpted White Marble Embossed Serif Title (Matches Ref 1:1) */}
                <h1
                  className={`font-editorial mt-2 leading-[0.92] font-medium tracking-[0.02em] uppercase select-none ${titleSizeClass}`}
                  style={{
                    color: '#F6F6F7',
                    WebkitTextStroke: '1px rgba(196, 199, 206, 0.82)',
                    textShadow:
                      '-1px -1px 0px rgba(255, 255, 255, 1), 0px 1px 0px #E2E4E8, 1px 2px 0px #D4D7DD, 2px 3.5px 1px #C6C9D0, 5px 10px 16px rgba(15, 23, 42, 0.16), 12px 22px 34px rgba(15, 23, 42, 0.09)',
                  }}
                >
                  {displayName}
                </h1>

                {/* Price + Clean Pastel Pill Badge */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                  <span className="tabular-nums-financial text-[28px] leading-none font-normal tracking-tight text-neutral-900 sm:text-[34px] lg:text-[38px]">
                    <RollingNumber
                      value={stock.price}
                      decimals={2}
                      prefix="$"
                      duration={0.45}
                      triggerOnView={false}
                      resetKey={stock.ticker}
                    />
                  </span>

                  <span
                    className={`tabular-nums-financial inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                      isPriceUp
                        ? 'bg-emerald-50/90 text-emerald-700'
                        : 'bg-rose-50/90 text-rose-700'
                    }`}
                  >
                    {isPriceUp ? '+' : ''}
                    {stock.changePercent.toFixed(2)}% ({isPriceUp ? '+' : '-'}$
                    {Math.abs(stock.change).toFixed(2)})
                  </span>
                </div>

                {/* US Market Impact Single Minimalist Line (No Box / No Clutter) */}
                <p className="tabular-nums-financial mt-3 text-[13px] font-normal text-neutral-500 sm:text-sm">
                  Market Cap{' '}
                  <span className="font-medium text-neutral-700">
                    {stock.marketCap}
                  </span>
                  <span className="mx-2 text-neutral-300">•</span>
                  S&amp;P 500 น้ำหนัก{' '}
                  <span className="font-medium text-neutral-700">
                    {sp500Weight.toFixed(1)}%
                  </span>
                </p>

                {/* Single-line Thai Company Definition */}
                <p className="mt-2.5 max-w-[460px] truncate text-xs font-normal text-neutral-600 sm:text-[13.5px]">
                  {stock.thaiSubtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM FLOOR DOCK: 7 Sculpted 3D Logos Directly on Sunlit Gallery Floor   */}
        {/* ========================================================================= */}
        <div className="pointer-events-auto absolute inset-x-0 bottom-3 z-30 flex justify-center px-4 sm:bottom-5">
          <nav
            aria-label="สลับดูหุ้น 7 นางฟ้า"
            className="flex max-w-full items-end gap-5 overflow-x-auto px-10 py-1 [scrollbar-width:none] sm:gap-8 sm:px-14 md:overflow-visible lg:gap-11 [&::-webkit-scrollbar]:hidden"
          >
            {ALL_STOCKS.map((item, idx) => {
              const isActive = item.ticker === stock.ticker;
              const itemNum = String(idx + 1).padStart(2, '0');
              const itemAccent = getDisplayAccent(item);

              return (
                <button
                  key={item.ticker}
                  type="button"
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    onSwitchStock(item.ticker, idx >= currentIndex ? 1 : -1);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`เปิดนิทรรศการ ${item.name} (${item.ticker})`}
                  className="group relative flex shrink-0 cursor-pointer flex-col items-center pt-2.5 pb-5 focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-300 rounded-xl"
                >
                  {/* Tiny Indicator Dot Above Active Logo (Matches Ref) */}
                  {isActive && (
                    <motion.span
                      layoutId="floorDockActiveDot"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="pointer-events-none absolute top-0 -right-1 h-2 w-2 rounded-full shadow-2xs"
                      style={{ backgroundColor: itemAccent }}
                    />
                  )}

                  {/* Sculpted 3D Logo Floating Slightly Above Floor */}
                  <motion.img
                    src={LOGO_3D_MAP[item.ticker]}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    animate={{
                      y: isActive ? -3 : 0,
                      scale: isActive ? 1.08 : 1,
                      opacity: isActive ? 1 : 0.88,
                    }}
                    whileHover={{ y: -5, scale: 1.12, opacity: 1 }}
                    transition={{ duration: 0.28, ease: MOTION_EASE }}
                    className="h-9 w-9 object-contain drop-shadow-[0_6px_10px_rgba(15,23,42,0.14)] select-none sm:h-11 sm:w-11 lg:h-12 lg:w-12"
                  />

                  {/* Soft Floor Contact Shadow Directly Beneath Each 3D Logo */}
                  <span
                    aria-hidden="true"
                    className="mt-1 h-1.5 w-8 rounded-full opacity-75 blur-[1.5px] sm:w-10"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(15,23,42,0.20) 0%, transparent 72%)',
                    }}
                  />

                  {/* Micro Exhibition Caption Under ONLY the Active Stock (Matches Ref) */}
                  <span
                    className={`tabular-nums-financial pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] font-medium tracking-[0.12em] whitespace-nowrap text-neutral-400 uppercase transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {item.ticker} • EXHIBITION {itemNum}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </motion.div>
    </section>
  );
}
