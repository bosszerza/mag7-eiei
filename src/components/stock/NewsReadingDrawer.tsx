import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import type { AiNewsItem, StockProfile } from '../../types/stock';
import { getDisplayAccent, hexToRgba, MOTION_EASE } from './stockTheme';

interface NewsReadingDrawerProps {
  stock: StockProfile;
  items: AiNewsItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

function buildFallbackSourceUrl(ticker: string, title: string): string {
  const query = encodeURIComponent(`${ticker} stock ${title}`);
  return `https://news.google.com/search?q=${query}`;
}

export function NewsReadingDrawer({
  stock,
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: NewsReadingDrawerProps) {
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const item = isOpen ? items[activeIndex] : null;
  const accent = getDisplayAccent(stock);

  // Escape & ArrowLeft/ArrowRight navigation inside drawer + scroll lock
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        e.stopPropagation();
        onChangeIndex(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && activeIndex < items.length - 1) {
        e.stopPropagation();
        onChangeIndex(activeIndex + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [activeIndex, isOpen, items.length, onChangeIndex, onClose]);

  const hasPrev = activeIndex !== null && activeIndex > 0;
  const hasNext = activeIndex !== null && activeIndex < items.length - 1;

  const drawerContent = (
    <AnimatePresence>
      {isOpen && item && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[80] flex justify-end"
        >
          {/* Dimmed Blurred Backdrop */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-[3px]"
          />

          {/* Slide-Over Editorial Reading Sheet */}
          <motion.aside
            key="drawer-sheet"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: MOTION_EASE }}
            className="relative z-10 flex h-full w-full max-w-[600px] flex-col bg-white shadow-2xl"
          >
            {/* Top Drawer Bar */}
            <div className="flex items-center justify-between border-b border-neutral-200/70 px-6 py-4 sm:px-8">
              <div className="flex items-center gap-2.5 text-xs">
                <span
                  className="tabular-nums-financial rounded-full px-2.5 py-0.5 font-bold"
                  style={{
                    backgroundColor: hexToRgba(accent, 0.1),
                    color: accent,
                  }}
                >
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
                <span className="font-medium text-neutral-500">
                  {stock.ticker} Editorial Brief
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างอ่านข่าว"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Story Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: MOTION_EASE }}
                >
                  {/* Refined Light Editorial Banner Strip (No Dark HQ Photography) */}
                  <div className="flex items-center justify-between border-y border-neutral-200/80 bg-[#F7F7F6] px-4 py-3 text-xs">
                    <span className="font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                      {stock.name} · ARCHIVE {String(activeIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums-financial font-medium text-neutral-400">
                      {item.date}
                    </span>
                  </div>

                  {/* Metadata Strip */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                        item.sentiment === 'bullish'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.sentiment === 'bullish'
                            ? 'bg-emerald-500'
                            : 'bg-amber-500'
                        }`}
                      />
                      {item.sentiment === 'bullish' ? 'เชิงบวก' : 'เฝ้าระวัง'}
                    </span>

                    <span className="font-semibold text-neutral-700">
                      {item.source}
                    </span>
                    <span className="text-neutral-300">·</span>
                    <span className="tabular-nums-financial text-neutral-400">
                      {item.date}
                    </span>
                  </div>

                  {/* Editorial Headline */}
                  <h2 className="font-display mt-3.5 text-xl leading-snug font-bold tracking-tight text-neutral-950 sm:text-2xl">
                    {item.title}
                  </h2>

                  {/* Affected Business Segment Pill */}
                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-neutral-600">
                    <Layers className="h-3.5 w-3.5 text-neutral-400" />
                    <span>กลุ่มธุรกิจที่เกี่ยวข้อง: {item.affectedSegment}</span>
                  </div>

                  {/* Spacious Thai AI Summary */}
                  <div className="mt-6 border-t border-neutral-200/70 pt-6">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-neutral-400 uppercase">
                      <Sparkles
                        className="h-3.5 w-3.5"
                        style={{ color: accent }}
                      />
                      <span>สรุปบทวิเคราะห์โดย AI</span>
                    </div>

                    <p className="mt-3 text-[15px] leading-[1.85] text-neutral-700 sm:text-[15.5px]">
                      {item.aiSummary}
                    </p>
                  </div>

                  {/* Key Takeaway Callout */}
                  <div className="relative mt-6 overflow-hidden rounded-2xl border border-neutral-200/70 bg-[#FAF9F6] p-5">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-4 left-0 w-[3px] rounded-r-full"
                      style={{ backgroundColor: accent }}
                    />
                    <p className="pl-2 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
                      Key Takeaway · ประเด็นสำคัญ
                    </p>
                    <p className="mt-1.5 pl-2 text-sm leading-relaxed font-medium text-neutral-900">
                      {item.keyTakeaway}
                    </p>
                  </div>

                  {/* External Original Source CTA (Light Hairline Museum Style — No Heavy Black Block) */}
                  <div className="mt-7">
                    <a
                      href={
                        item.sourceUrl ??
                        buildFallbackSourceUrl(stock.ticker, item.title)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 bg-[#F7F7F6] px-5 py-3 text-sm font-semibold text-neutral-900 transition-all hover:border-neutral-900 hover:bg-white"
                    >
                      <span>เปิดอ่านข่าวต้นทาง ({item.source})</span>
                      <ExternalLink
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: accent }}
                      />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Prev / Next Story Bar */}
            <div className="flex items-center justify-between border-t border-neutral-200/70 bg-[#FAF9F6] px-6 py-3.5 sm:px-8">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => hasPrev && onChangeIndex(activeIndex - 1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200/60 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>ข่าวก่อนหน้า</span>
              </button>

              <button
                type="button"
                disabled={!hasNext}
                onClick={() => hasNext && onChangeIndex(activeIndex + 1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200/60 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>ข่าวถัดไป</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(drawerContent, document.body);
}
