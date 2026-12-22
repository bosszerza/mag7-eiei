import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Sparkles, X, ArrowRight } from 'lucide-react';
import { ALL_STOCKS, DAILY_OVERVIEW_SUMMARY } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';

interface LibertyHeroProps {
  activeStock: StockProfile | null;
  occludeBackgroundColor?: string;
  paddingTopClass?: string;
}

const VIDEO_FILTER_MAP: Record<StockTicker, string> = {
  NVDA: 'hue-rotate(0deg) saturate(1.15) brightness(1.06) contrast(1.08)',
  AAPL: 'hue-rotate(0deg) saturate(0.08) brightness(1.08) contrast(1.08)',
  MSFT: 'hue-rotate(105deg) saturate(0.95) brightness(1.06) contrast(1.08)',
  GOOGL: 'hue-rotate(120deg) saturate(0.95) brightness(1.06) contrast(1.08)',
  AMZN: 'hue-rotate(-68deg) saturate(1.25) brightness(1.06) contrast(1.08)',
  META: 'hue-rotate(135deg) saturate(1.25) brightness(1.06) contrast(1.08)',
  TSLA: 'hue-rotate(-95deg) saturate(1.3) brightness(1.06) contrast(1.08)',
};

const DEFAULT_VIDEO_FILTER =
  'hue-rotate(-55deg) saturate(0.95) brightness(1.06) contrast(1.08)';

function getVideoFilter(activeStock: StockProfile | null): string {
  if (!activeStock) return DEFAULT_VIDEO_FILTER;
  return VIDEO_FILTER_MAP[activeStock.ticker] ?? DEFAULT_VIDEO_FILTER;
}

const MSFT_LEFT_WING_GRADIENT =
  'linear-gradient(172deg, transparent 20%, #F25022 28%, #F25022 39%, #00A4EF 44%, #00A4EF 55%, transparent 63%)';

const MSFT_RIGHT_WING_GRADIENT =
  'linear-gradient(188deg, transparent 20%, #7FBA00 28%, #7FBA00 39%, #FFB900 44%, #FFB900 55%, transparent 63%)';

const GOOGL_LEFT_WING_GRADIENT =
  'linear-gradient(145deg, transparent 18%, #EA4335 25%, #EA4335 33%, #FBBC05 39%, #34A853 45%, #4285F4 51%, #4285F4 60%, transparent 68%)';

const GOOGL_RIGHT_WING_GRADIENT =
  'linear-gradient(215deg, transparent 18%, #EA4335 25%, #EA4335 33%, #FBBC05 39%, #34A853 45%, #4285F4 51%, #4285F4 60%, transparent 68%)';

const GOOGL_LEFT_WING_ROOT_MASK =
  'radial-gradient(ellipse 11.5% 19.5% at 39% 43%, #000 28%, rgba(0,0,0,0.6) 60%, transparent 100%)';

const GOOGL_RIGHT_WING_ROOT_MASK =
  'radial-gradient(ellipse 11.5% 19.5% at 61% 43%, #000 28%, rgba(0,0,0,0.6) 60%, transparent 100%)';

const MSFT_BODY_REFLECTION_GRADIENT =
  'linear-gradient(165deg, transparent 12%, #F25022 24%, #7FBA00 44%, #00A4EF 64%, #FFB900 82%, transparent 94%)';

const GOOGL_BODY_REFLECTION_GRADIENT =
  'linear-gradient(165deg, transparent 12%, #EA4335 24%, #FBBC05 42%, #34A853 60%, #4285F4 78%, transparent 92%)';

const BODY_ONLY_MASK =
  'linear-gradient(to right, transparent 41%, black 44%, black 56%, transparent 59%)';

const LEFT_WING_ROOT_MASK =
  'radial-gradient(ellipse 11.5% 17.5% at 39% 41%, #000 28%, rgba(0,0,0,0.6) 60%, transparent 100%)';

const RIGHT_WING_ROOT_MASK =
  'radial-gradient(ellipse 11.5% 17.5% at 61% 41%, #000 28%, rgba(0,0,0,0.6) 60%, transparent 100%)';

const TORSO_EXCLUSION_MASK =
  'linear-gradient(to right, black 0%, black 42%, transparent 44.5%, transparent 55.5%, black 58%, black 100%)';

const SILHOUETTE_MASK_STYLE: React.CSSProperties = {
  maskImage: "url('/images/liberty-wings.png')",
  WebkitMaskImage: "url('/images/liberty-wings.png')",
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

export function LibertyHero({
  activeStock,
  occludeBackgroundColor,
  paddingTopClass = '',
}: LibertyHeroProps) {
  const navigate = useNavigate();
  const [torchOpen, setTorchOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const refA = useRef<HTMLVideoElement>(null);
  const refB = useRef<HTMLVideoElement>(null);

  const isPrismBrand =
    activeStock?.ticker === 'MSFT' || activeStock?.ticker === 'GOOGL';
  const leftPrismGradient =
    activeStock?.ticker === 'MSFT'
      ? MSFT_LEFT_WING_GRADIENT
      : GOOGL_LEFT_WING_GRADIENT;
  const rightPrismGradient =
    activeStock?.ticker === 'MSFT'
      ? MSFT_RIGHT_WING_GRADIENT
      : GOOGL_RIGHT_WING_GRADIENT;
  const leftWingRootMask =
    activeStock?.ticker === 'GOOGL'
      ? GOOGL_LEFT_WING_ROOT_MASK
      : LEFT_WING_ROOT_MASK;
  const rightWingRootMask =
    activeStock?.ticker === 'GOOGL'
      ? GOOGL_RIGHT_WING_ROOT_MASK
      : RIGHT_WING_ROOT_MASK;
  const bodyReflectionGradient =
    activeStock?.ticker === 'MSFT'
      ? MSFT_BODY_REFLECTION_GRADIENT
      : GOOGL_BODY_REFLECTION_GRADIENT;

  const boxSizeClass = occludeBackgroundColor
    ? 'h-[440px] sm:h-[520px] lg:h-[72dvh] lg:max-h-[640px]'
    : 'h-[480px] sm:h-[580px] lg:h-[82dvh] lg:max-h-[760px]';

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!torchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTorchOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setTorchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [torchOpen]);

  // Permanent seamless dual-video crossfade loop on /videos/liberty-hero.webm
  useEffect(() => {
    const vA = refA.current;
    const vB = refB.current;
    if (!vA || !vB) return;

    let rafId = 0;
    let cancelled = false;
    const fadeSec = 1.8;

    let active = vA;
    let standby = vB;
    let isFading = false;

    const getDuration = (v: HTMLVideoElement) =>
      Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 10.0;

    active.currentTime = 0;
    active.style.zIndex = '1';
    active.style.opacity = '1';
    active.play().catch(() => {});

    standby.pause();
    standby.currentTime = 0;
    standby.style.zIndex = '0';
    standby.style.opacity = '0';

    const onVisibilityChange = () => {
      if (document.hidden) {
        active.pause();
        standby.pause();
      } else {
        active.play().catch(() => {});
        if (isFading) {
          standby.play().catch(() => {});
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    const tick = () => {
      if (cancelled) return;
      if (!document.hidden) {
        const dur = getDuration(active);

        if (!isFading && active.currentTime >= dur - fadeSec) {
          isFading = true;
          standby.currentTime = 0;
          standby.style.zIndex = '2';
          standby.style.opacity = '0';
          standby.play().catch(() => {});
        }

        if (isFading) {
          const activeProgress = (active.currentTime - (dur - fadeSec)) / fadeSec;
          const standbyProgress = standby.currentTime / fadeSec;
          const t = Math.min(1, Math.max(0, Math.max(activeProgress, standbyProgress)));
          const eased = t * t * (3 - 2 * t);
          standby.style.opacity = String(eased);

          if (t >= 1) {
            const prevActive = active;
            active = standby;
            standby = prevActive;

            active.style.zIndex = '1';
            active.style.opacity = '1';

            standby.pause();
            standby.style.zIndex = '0';
            standby.style.opacity = '0';
            isFading = false;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <>
      {/* Layer 0 (z-[15]): Inset Solid Silhouette Backing (blocks z-10 TESLA bleed-through with 0px white halo) */}
      {occludeBackgroundColor && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[15] flex items-center justify-center select-none ${paddingTopClass}`}
        >
          <div
            className={`pointer-events-none relative aspect-[16/9] max-w-none shrink-0 ${boxSizeClass}`}
          >
            <div
              className="h-full w-full"
              style={{
                backgroundColor: occludeBackgroundColor,
                ...SILHOUETTE_MASK_STYLE,
                transform: 'scale(0.962) translateY(0.5%)',
              }}
            />
          </div>
        </div>
      )}

      {/* Layer 1: Video & Prism Layer with mix-blend-multiply directly on z-20 (un-isolated) */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center mix-blend-multiply select-none ${paddingTopClass}`}
      >
        <div
          className={`pointer-events-none relative aspect-[16/9] max-w-none shrink-0 ${boxSizeClass}`}
        >
          <div
            className="pointer-events-none relative h-full w-full"
            style={{
              filter: getVideoFilter(activeStock),
              transition: 'filter 0.4s ease',
            }}
          >
            <video
              ref={refA}
              src="/videos/liberty-hero.webm"
              muted
              playsInline
              preload="auto"
              aria-label="เทพีเสรีภาพติดปีกสีขาว MAG 7 THAI"
              className="absolute inset-0 h-full w-full object-contain"
            />
            <video
              ref={refB}
              src="/videos/liberty-hero.webm"
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-contain"
              style={{ opacity: 0, zIndex: 0 }}
            />
          </div>

          {/* 4-Color Symmetrical Inner-Wing Prism Overlays for MSFT and GOOGL */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 mix-blend-multiply"
            style={{
              ...SILHOUETTE_MASK_STYLE,
              opacity: isPrismBrand ? 0.56 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              className="relative h-full w-full"
              style={{
                maskImage: TORSO_EXCLUSION_MASK,
                WebkitMaskImage: TORSO_EXCLUSION_MASK,
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: leftPrismGradient,
                  maskImage: leftWingRootMask,
                  WebkitMaskImage: leftWingRootMask,
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: rightPrismGradient,
                  maskImage: rightWingRootMask,
                  WebkitMaskImage: rightWingRootMask,
                }}
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 mix-blend-color"
            style={{
              ...SILHOUETTE_MASK_STYLE,
              opacity: isPrismBrand ? 0.52 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              className="relative h-full w-full"
              style={{
                maskImage: TORSO_EXCLUSION_MASK,
                WebkitMaskImage: TORSO_EXCLUSION_MASK,
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: leftPrismGradient,
                  maskImage: leftWingRootMask,
                  WebkitMaskImage: leftWingRootMask,
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: rightPrismGradient,
                  maskImage: rightWingRootMask,
                  WebkitMaskImage: rightWingRootMask,
                }}
              />
            </div>
          </div>

          {/* Statue Body 4-Color Drapery Reflection for MSFT & GOOGL */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 mix-blend-multiply"
            style={{
              ...SILHOUETTE_MASK_STYLE,
              opacity: isPrismBrand ? 0.1 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              className="h-full w-full"
              style={{
                background: bodyReflectionGradient,
                maskImage: BODY_ONLY_MASK,
                WebkitMaskImage: BODY_ONLY_MASK,
              }}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 mix-blend-color"
            style={{
              ...SILHOUETTE_MASK_STYLE,
              opacity: isPrismBrand ? 0.18 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              className="h-full w-full"
              style={{
                background: bodyReflectionGradient,
                maskImage: BODY_ONLY_MASK,
                WebkitMaskImage: BODY_ONLY_MASK,
              }}
            />
          </div>

          {/* Authentic 4-Color Prism Glow on Torch Flame for MSFT & GOOGL */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 h-14 w-12 -translate-x-1/2 -translate-y-[65%] rounded-full mix-blend-color blur-[4px]"
            style={{
              left: '44.3%',
              top: '7.8%',
              background:
                activeStock?.ticker === 'MSFT'
                  ? 'conic-gradient(from 0deg, #7FBA00 0deg 90deg, #FFB900 90deg 180deg, #00A4EF 180deg 270deg, #F25022 270deg 360deg)'
                  : 'linear-gradient(180deg, #EA4335 0%, #FBBC05 33%, #34A853 66%, #4285F4 100%)',
              opacity: isPrismBrand ? 0.85 : 0,
              transition: 'opacity 0.4s ease',
            }}
          />
        </div>
      </div>

      {/* Layer 2: Sibling Torch Hotspot & Opaque Glassmorphism Popover (NO mix-blend-multiply) */}
      <div
        className={`pointer-events-none absolute inset-0 z-40 flex items-center justify-center select-none ${paddingTopClass}`}
      >
        <div
          className={`pointer-events-none relative aspect-[16/9] max-w-none shrink-0 ${boxSizeClass}`}
        >
          <div
            ref={popoverRef}
            className="pointer-events-auto absolute z-50"
            style={{ left: '44.3%', top: '7.8%' }}
          >
            <motion.button
              type="button"
              onClick={() => setTorchOpen((prev) => !prev)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              aria-label="เปิดสรุปภาพรวม 7 นางฟ้าประจำวัน"
              aria-expanded={torchOpen}
              className="group relative flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent focus:outline-none"
            >
              <span className="pointer-events-none h-11 w-11 rounded-full border border-amber-400/0 transition-all duration-300 group-hover:border-amber-400/55 group-hover:shadow-[0_0_16px_rgba(245,158,11,0.35)]" />

              {!torchOpen && (
                <div className="pointer-events-none absolute top-1/2 left-14 hidden -translate-y-1/2 flex-col rounded-2xl border border-slate-200/85 bg-white/92 px-3 py-1.5 text-left whitespace-nowrap shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)] backdrop-blur-md transition-transform duration-200 group-hover:translate-x-0.5 sm:flex">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                    <Flame className="h-3 w-3 text-amber-500" />
                    <span>คลิกดูภาพรวม 7 นางฟ้าวันนี้</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      เชิงบวก {DAILY_OVERVIEW_SUMMARY.positiveCount}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      เฝ้าระวัง {DAILY_OVERVIEW_SUMMARY.cautionCount}
                    </span>
                  </div>
                </div>
              )}
            </motion.button>

            <AnimatePresence>
              {torchOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 6 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute top-6 left-1/2 z-50 w-[300px] -translate-x-1/2 rounded-3xl border border-slate-200/80 bg-white/95 p-4 text-left shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:w-[340px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-slate-400">
                          {DAILY_OVERVIEW_SUMMARY.dateLabel}
                        </p>
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {DAILY_OVERVIEW_SUMMARY.headline}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTorchOpen(false)}
                      aria-label="ปิดสรุปภาพรวม"
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      เชิงบวก {DAILY_OVERVIEW_SUMMARY.positiveCount} ตัว
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      เฝ้าระวัง {DAILY_OVERVIEW_SUMMARY.cautionCount} ตัว
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {DAILY_OVERVIEW_SUMMARY.summaryText}
                  </p>

                  <div className="mt-3.5 grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-3">
                    {ALL_STOCKS.map((s) => (
                      <button
                        key={s.ticker}
                        type="button"
                        onClick={() => {
                          setTorchOpen(false);
                          navigate(`/stock/${s.ticker}`);
                        }}
                        className="group flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-left transition-colors hover:border-slate-200 hover:bg-white"
                      >
                        <div className="flex items-center gap-1.5">
                          <img
                            src={s.logoPath}
                            alt={s.ticker}
                            className="h-3.5 w-3.5 object-contain"
                          />
                          <span className="font-display text-xs font-bold text-slate-800">
                            {s.ticker}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                            s.dailySentiment === 'positive'
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {s.dailyStatusLabel}
                          <ArrowRight className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100" />
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
