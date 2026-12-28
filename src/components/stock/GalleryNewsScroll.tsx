import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import type { AiNewsItem, StockProfile } from '../../types/stock';
import type { StockNewsResult } from '../../hooks/useStockNews';
import { NewsReadingDrawer } from './NewsReadingDrawer';
import { getDisplayAccent, MOTION_EASE } from './stockTheme';

interface GalleryNewsScrollProps {
  stock: StockProfile;
  news: StockNewsResult;
}

interface MuseumNewsFrameCardProps {
  item: AiNewsItem;
  index: number;
  accent: string;
  onOpen: (idx: number) => void;
  className?: string;
}

/**
 * Pure Neoclassical Museum-Framed News Card
 * Crisp white surface, 1px hairline border, generous padding, oversized serif numeral,
 * subtle brand accent hairline, and zero dark clutter.
 */
function MuseumNewsFrameCard({
  item,
  index,
  accent,
  onOpen,
  className = '',
}: MuseumNewsFrameCardProps) {
  const isBullish = item.sentiment === 'bullish';
  const frameNum = String(index + 1).padStart(2, '0');

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(index)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(index);
        }
      }}
      className={`group relative flex shrink-0 cursor-pointer flex-col justify-between overflow-hidden border border-neutral-200/85 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_24px_52px_-28px_rgba(15,23,42,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 sm:p-8 ${className}`}
    >
      {/* Delicate Top Brand Accent Hairline */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 h-[2px] w-14 transition-all duration-500 ease-out group-hover:w-full"
        style={{ backgroundColor: accent }}
      />

      {/* Top Row: Exhibition Number + Sentiment + Source */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-editorial tabular-nums-financial text-4xl leading-none font-normal text-neutral-300 transition-colors duration-300 group-hover:text-neutral-900">
            {frameNum}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isBullish
                ? 'border-emerald-200/80 bg-emerald-50/75 text-emerald-700'
                : 'border-amber-200/80 bg-amber-50/75 text-amber-800'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBullish ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span>{isBullish ? 'เชิงบวก' : 'เฝ้าระวัง'}</span>
          </span>
        </div>

        {/* Source & Date Meta */}
        <div className="mt-5 flex items-center gap-2 text-[11.5px] text-neutral-400">
          <span className="truncate font-semibold text-neutral-700">
            {item.source}
          </span>
          <span className="text-neutral-300">·</span>
          <span className="tabular-nums-financial shrink-0">{item.date}</span>
        </div>

        {/* Crisp Thai Headline */}
        <h3 className="font-display mt-3 line-clamp-3 text-[17.5px] leading-[1.45] font-bold tracking-tight text-neutral-950 transition-colors group-hover:text-neutral-700 sm:text-[19px]">
          {item.title}
        </h3>

        {/* Concise 2-3 Line Summary */}
        <p className="mt-3.5 line-clamp-3 text-sm leading-[1.75] text-neutral-500">
          {item.aiSummary}
        </p>
      </div>

      {/* Bottom Hairline Footer */}
      <div className="mt-7 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4 text-xs">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-neutral-400">
          <Layers className="h-3.5 w-3.5 shrink-0 text-neutral-300" />
          <span className="truncate">{item.affectedSegment}</span>
        </span>

        <span
          className="inline-flex shrink-0 items-center gap-1 font-semibold transition-transform duration-300 group-hover:translate-x-0.5"
          style={{ color: accent }}
        >
          <span>อ่านสรุป</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </article>
  );
}

/**
 * Section 3 — "Gallery Horizontal Scroll" (`#news`)
 * Desktop (md+): Sticky full-height museum gallery translating vertical scroll smoothly
 * into horizontal traversal across framed news exhibits with live counter & hairline progress.
 * Mobile (<md): Native snap horizontal swipe gallery without sticky scroll locking.
 */
export function GalleryNewsScroll({ stock, news }: GalleryNewsScrollProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const [drawerIndex, setDrawerIndex] = useState<number | null>(null);
  const [maxTranslatePx, setMaxTranslatePx] = useState(0);
  const [activeCardNumber, setActiveCardNumber] = useState(1);

  const newsItems = news.items;
  const totalCards = Math.max(1, newsItems.length);
  const accent = getDisplayAccent(stock);

  // Close drawer cleanly on stock switch
  useEffect(() => {
    setDrawerIndex(null);
    setActiveCardNumber(1);
  }, [stock.ticker]);

  // Measure exact horizontal travel distance so there is zero dead trailing space
  useLayoutEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !railRef.current) return;
      const overflow = railRef.current.scrollWidth - viewportRef.current.clientWidth;
      setMaxTranslatePx(Math.max(0, overflow));
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (railRef.current) ro.observe(railRef.current);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [newsItems.length, stock.ticker]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.45,
  });

  // Gentle dwell at both ends (4% start, 94% end) so first & last frames rest comfortably
  const railX = useTransform(smoothProgress, [0.04, 0.94], [0, -maxTranslatePx]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.max(0, Math.min(1, (latest - 0.04) / 0.9));
    const idx = Math.min(totalCards, Math.max(1, Math.round(clamped * (totalCards - 1)) + 1));
    if (idx !== activeCardNumber) {
      setActiveCardNumber(idx);
    }
  });

  // Dynamic track height scaled cleanly to number of news items (220vh .. 350vh)
  const trackHeightVh = Math.max(210, Math.min(350, 140 + totalCards * 42));
  const formattedCurrent = String(activeCardNumber).padStart(2, '0');
  const formattedTotal = String(totalCards).padStart(2, '0');

  return (
    <section
      id="news"
      aria-label="ข่าวเด่นประจำวัน"
      className="relative z-20 scroll-mt-[69px] bg-[#FAFAFA]"
    >
      {/* DESKTOP (md+): Sticky Gallery Horizontal Scroll */}
      <div
        ref={trackRef}
        className="relative hidden md:block"
        style={{ height: `${trackHeightVh}vh` }}
      >
        <div className="sticky top-[69px] flex h-[calc(100dvh-69px)] min-h-[580px] flex-col justify-between overflow-hidden border-y border-neutral-200/80 bg-[#FAFAFA]">
          {/* Subtle Warm Sunlight Wash on Top-Right Gallery Wall */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(122deg, rgba(255,255,255,0.65) 0%, rgba(250,250,250,0) 48%, rgba(244,244,242,0.55) 100%)',
            }}
          />

          {/* Top Gallery Wall Header & Live Counter */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] items-end justify-between gap-6 px-8 pt-9 lg:px-12 lg:pt-11">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>02 / GALLERY EXHIBITION</span>
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-neutral-950 lg:text-[32px]">
                ข่าวเด่นประจำวัน
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <span className="hidden items-center gap-1.5 text-xs text-neutral-400 lg:inline-flex">
                <span>เลื่อนลงเพื่อชมกรอบข่าว</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>

              <div className="tabular-nums-financial flex items-baseline gap-2 border-l border-neutral-200/80 pl-6">
                <span className="font-editorial text-3xl leading-none font-semibold text-neutral-950">
                  {formattedCurrent}
                </span>
                <span className="text-neutral-300">—</span>
                <span className="font-editorial text-xl leading-none text-neutral-400">
                  {formattedTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Horizontal Museum Frame Rail */}
          <div
            ref={viewportRef}
            className="relative z-10 flex w-full flex-1 items-center overflow-hidden"
          >
            <motion.div
              ref={railRef}
              style={{ x: railX }}
              className="flex items-stretch gap-6 px-8 will-change-transform lg:gap-8 lg:px-12"
            >
              {newsItems.map((item, idx) => (
                <MuseumNewsFrameCard
                  key={item.id}
                  item={item}
                  index={idx}
                  accent={accent}
                  onOpen={setDrawerIndex}
                  className="min-h-[340px] w-[390px] lg:min-h-[368px] lg:w-[424px]"
                />
              ))}
              {/* Right gallery wall breathing margin */}
              <div aria-hidden="true" className="w-8 shrink-0 lg:w-16" />
            </motion.div>
          </div>

          {/* Bottom Gallery Scroll Progress Hairline */}
          <div className="relative z-10 mx-auto w-full max-w-[1320px] px-8 pb-8 lg:px-12 lg:pb-10">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400">
              <span>
                คลิกที่กรอบข่าวเพื่อเปิดอ่านบทวิเคราะห์ AI ฉบับเต็ม ({stock.ticker})
              </span>
              <span className="tabular-nums-financial tracking-[0.14em] uppercase">
                {formattedCurrent} / {formattedTotal}
              </span>
            </div>
            <div className="mt-3 h-px w-full overflow-hidden bg-neutral-200/90">
              <motion.div
                style={{
                  scaleX: smoothProgress,
                  transformOrigin: 'left center',
                  backgroundColor: accent,
                }}
                className="h-[2px] w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE FALLBACK (< md): Native Horizontal Swipe Gallery */}
      <div className="border-y border-neutral-200/80 bg-[#FAFAFA] py-14 md:hidden">
        <div className="px-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span>02 / GALLERY EXHIBITION</span>
              </div>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-neutral-950">
                ข่าวเด่นประจำวัน
              </h2>
            </div>

            <span className="font-editorial tabular-nums-financial text-xl text-neutral-500">
              01 — {formattedTotal}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-neutral-400">
            ปัดซ้าย-ขวาเพื่อชมข่าว และแตะที่กรอบข่าวเพื่ออ่านฉบับเต็ม
          </p>
        </div>

        <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {newsItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.06, 0.24),
                ease: MOTION_EASE,
              }}
              className="snap-center"
            >
              <MuseumNewsFrameCard
                item={item}
                index={idx}
                accent={accent}
                onOpen={setDrawerIndex}
                className="min-h-[320px] w-[84vw] max-w-[360px]"
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Slide-Over Museum Editorial Reading Drawer */}
      <NewsReadingDrawer
        stock={stock}
        items={newsItems}
        activeIndex={drawerIndex}
        onClose={() => setDrawerIndex(null)}
        onChangeIndex={setDrawerIndex}
      />
    </section>
  );
}
