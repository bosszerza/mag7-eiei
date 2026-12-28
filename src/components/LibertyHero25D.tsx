import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Flame, Sparkles, X } from 'lucide-react';
import { DAILY_OVERVIEW_SUMMARY } from '../data/stocks';
import type { StockProfile, StockTicker } from '../types/stock';
import { MarketWatchlist } from './stock/MarketWatchlist';

interface LibertyHero25DProps {
  activeStock: StockProfile | null;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  reducedMotion?: boolean;
  paddingTopClass?: string;
}

interface WingColorTheme {
  aura: string;
  leftTint: string;
  rightTint: string;
  bodyRim: string;
  particleColor: string;
  torchGlow: string;
  tintOpacity: number;
}

const DEFAULT_THEME: WingColorTheme = {
  aura: 'radial-gradient(ellipse 62% 52% at 50% 44%, rgba(251, 191, 36, 0.14) 0%, rgba(226, 232, 240, 0.16) 45%, transparent 75%)',
  leftTint: 'linear-gradient(140deg, rgba(254, 243, 199, 0.22) 0%, transparent 72%)',
  rightTint: 'linear-gradient(220deg, rgba(254, 243, 199, 0.22) 0%, transparent 72%)',
  bodyRim: 'rgba(251, 191, 36, 0.16)',
  particleColor: '#D97706',
  torchGlow: 'radial-gradient(circle, rgba(251, 191, 36, 0.85) 0%, rgba(245, 158, 11, 0.35) 45%, transparent 72%)',
  tintOpacity: 0.26,
};

const STOCK_WING_THEMES: Record<StockTicker, WingColorTheme> = {
  NVDA: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(118, 185, 0, 0.26) 0%, rgba(163, 230, 53, 0.1) 48%, transparent 76%)',
    leftTint: 'linear-gradient(138deg, #A3E635 0%, #76B900 48%, rgba(118, 185, 0, 0.25) 85%, transparent 100%)',
    rightTint: 'linear-gradient(222deg, #A3E635 0%, #76B900 48%, rgba(118, 185, 0, 0.25) 85%, transparent 100%)',
    bodyRim: 'rgba(118, 185, 0, 0.24)',
    particleColor: '#76B900',
    torchGlow: 'radial-gradient(circle, rgba(163, 230, 53, 0.9) 0%, rgba(118, 185, 0, 0.42) 48%, transparent 74%)',
    tintOpacity: 0.52,
  },
  AAPL: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(148, 163, 184, 0.24) 0%, rgba(203, 213, 225, 0.12) 48%, transparent 76%)',
    leftTint: 'linear-gradient(138deg, #E2E8F0 0%, #94A3B8 52%, rgba(71, 85, 105, 0.24) 88%, transparent 100%)',
    rightTint: 'linear-gradient(222deg, #E2E8F0 0%, #94A3B8 52%, rgba(71, 85, 105, 0.24) 88%, transparent 100%)',
    bodyRim: 'rgba(148, 163, 184, 0.26)',
    particleColor: '#64748B',
    torchGlow: 'radial-gradient(circle, rgba(226, 232, 240, 0.95) 0%, rgba(148, 163, 184, 0.45) 48%, transparent 74%)',
    tintOpacity: 0.48,
  },
  MSFT: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(0, 164, 239, 0.18) 0%, rgba(242, 80, 34, 0.12) 40%, rgba(127, 186, 0, 0.08) 64%, transparent 80%)',
    leftTint: 'linear-gradient(162deg, #F25022 8%, #F25022 36%, #00A4EF 52%, #00A4EF 86%, transparent 100%)',
    rightTint: 'linear-gradient(198deg, #7FBA00 8%, #7FBA00 36%, #FFB900 52%, #FFB900 86%, transparent 100%)',
    bodyRim: 'rgba(0, 164, 239, 0.22)',
    particleColor: '#00A4EF',
    torchGlow: 'conic-gradient(from 0deg, #7FBA00 0deg 90deg, #FFB900 90deg 180deg, #00A4EF 180deg 270deg, #F25022 270deg 360deg)',
    tintOpacity: 0.56,
  },
  GOOGL: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(66, 133, 244, 0.2) 0%, rgba(251, 188, 5, 0.12) 42%, rgba(52, 168, 83, 0.1) 64%, transparent 80%)',
    leftTint: 'linear-gradient(148deg, #EA4335 8%, #FBBC05 34%, #34A853 60%, #4285F4 86%)',
    rightTint: 'linear-gradient(212deg, #EA4335 8%, #FBBC05 34%, #34A853 60%, #4285F4 86%)',
    bodyRim: 'rgba(66, 133, 244, 0.22)',
    particleColor: '#4285F4',
    torchGlow: 'linear-gradient(180deg, #EA4335 0%, #FBBC05 33%, #34A853 66%, #4285F4 100%)',
    tintOpacity: 0.54,
  },
  AMZN: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(255, 153, 0, 0.26) 0%, rgba(251, 191, 36, 0.11) 48%, transparent 76%)',
    leftTint: 'linear-gradient(138deg, #FDE047 0%, #FF9900 48%, rgba(234, 88, 12, 0.26) 88%, transparent 100%)',
    rightTint: 'linear-gradient(222deg, #FDE047 0%, #FF9900 48%, rgba(234, 88, 12, 0.26) 88%, transparent 100%)',
    bodyRim: 'rgba(255, 153, 0, 0.24)',
    particleColor: '#FF9900',
    torchGlow: 'radial-gradient(circle, rgba(253, 224, 71, 0.95) 0%, rgba(255, 153, 0, 0.48) 48%, transparent 74%)',
    tintOpacity: 0.52,
  },
  META: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(6, 104, 225, 0.24) 0%, rgba(56, 189, 248, 0.12) 48%, transparent 76%)',
    leftTint: 'linear-gradient(138deg, #38BDF8 0%, #0668E1 52%, rgba(29, 78, 216, 0.26) 88%, transparent 100%)',
    rightTint: 'linear-gradient(222deg, #38BDF8 0%, #0668E1 52%, rgba(29, 78, 216, 0.26) 88%, transparent 100%)',
    bodyRim: 'rgba(6, 104, 225, 0.24)',
    particleColor: '#0668E1',
    torchGlow: 'radial-gradient(circle, rgba(56, 189, 248, 0.92) 0%, rgba(6, 104, 225, 0.45) 48%, transparent 74%)',
    tintOpacity: 0.52,
  },
  TSLA: {
    aura: 'radial-gradient(ellipse 64% 52% at 50% 44%, rgba(227, 25, 55, 0.25) 0%, rgba(251, 113, 133, 0.11) 48%, transparent 76%)',
    leftTint: 'linear-gradient(138deg, #FB7185 0%, #E31937 50%, rgba(159, 18, 57, 0.26) 88%, transparent 100%)',
    rightTint: 'linear-gradient(222deg, #FB7185 0%, #E31937 50%, rgba(159, 18, 57, 0.26) 88%, transparent 100%)',
    bodyRim: 'rgba(227, 25, 55, 0.24)',
    particleColor: '#E31937',
    torchGlow: 'radial-gradient(circle, rgba(251, 113, 133, 0.92) 0%, rgba(227, 25, 55, 0.46) 48%, transparent 74%)',
    tintOpacity: 0.52,
  },
};

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  driftY: number;
  layer: 'back' | 'front';
}

const DEPTH_PARTICLES: ParticleSpec[] = [
  { id: 1, left: '16%', top: '24%', size: 5, duration: 5.2, delay: 0.2, driftY: -18, layer: 'back' },
  { id: 2, left: '26%', top: '56%', size: 4, duration: 6.1, delay: 1.1, driftY: -14, layer: 'back' },
  { id: 3, left: '74%', top: '22%', size: 5, duration: 5.7, delay: 0.6, driftY: -20, layer: 'back' },
  { id: 4, left: '82%', top: '48%', size: 4, duration: 6.4, delay: 1.5, driftY: -16, layer: 'back' },
  { id: 5, left: '34%', top: '18%', size: 3.5, duration: 4.8, delay: 0.8, driftY: -12, layer: 'back' },
  { id: 6, left: '66%', top: '60%', size: 4, duration: 5.9, delay: 0.4, driftY: -15, layer: 'back' },
  { id: 7, left: '22%', top: '38%', size: 6, duration: 4.9, delay: 0.3, driftY: -22, layer: 'front' },
  { id: 8, left: '78%', top: '34%', size: 6, duration: 5.4, delay: 1.3, driftY: -20, layer: 'front' },
  { id: 9, left: '38%', top: '72%', size: 4.5, duration: 5.6, delay: 0.9, driftY: -16, layer: 'front' },
  { id: 10, left: '62%', top: '70%', size: 4.5, duration: 6.2, delay: 1.7, driftY: -18, layer: 'front' },
  { id: 11, left: '43%', top: '14%', size: 5, duration: 4.4, delay: 0.5, driftY: -18, layer: 'front' },
  { id: 12, left: '58%', top: '28%', size: 4, duration: 5.1, delay: 1.0, driftY: -14, layer: 'front' },
];

const LEFT_WING_MASK: React.CSSProperties = {
  maskImage: "url('/assets/wing-left.png')",
  WebkitMaskImage: "url('/assets/wing-left.png')",
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

const RIGHT_WING_MASK: React.CSSProperties = {
  maskImage: "url('/assets/wing-right.png')",
  WebkitMaskImage: "url('/assets/wing-right.png')",
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

const STATUE_BODY_MASK: React.CSSProperties = {
  maskImage: "url('/assets/statue-no-base.png')",
  WebkitMaskImage: "url('/assets/statue-no-base.png')",
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

/** Clips out the tiny stray dark artifact near the top-right corner of wing-left.png */
const LEFT_WING_CLEAN_CLIP =
  'polygon(0% 0%, 60% 0%, 60% 14%, 100% 14%, 100% 100%, 0% 100%)';

/** Soft feather taper along the bottom cropped edge of both wing PNGs */
const WING_BOTTOM_FEATHER_MASK: React.CSSProperties = {
  maskImage:
    'linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.6) 86%, transparent 100%)',
  WebkitMaskImage:
    'linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.6) 86%, transparent 100%)',
};

const STAGE_SIZE_CLASS =
  'aspect-[4/3] h-[440px] max-w-none shrink-0 sm:h-[520px] lg:h-[72dvh] lg:max-h-[650px]';

export function LibertyHero25D({
  activeStock,
  smoothX,
  smoothY,
  reducedMotion = false,
  paddingTopClass = '',
}: LibertyHero25DProps) {
  const navigate = useNavigate();
  const [torchOpen, setTorchOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const theme = activeStock ? STOCK_WING_THEMES[activeStock.ticker] : DEFAULT_THEME;
  const isHovered = Boolean(activeStock);

  // --- Multi-Plane 2.5D Parallax Transforms (Zero React re-renders) ---
  // Subtle perspective tilt on statue & wings independently (strict z-index layering preserved)
  const statueRotateY = useTransform(smoothX, [-0.5, 0.5], [-5.5, 5.5]);
  const statueRotateX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);

  // Layer 1 (Back Aura): moves opposite & slowest
  const auraX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const auraY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  // Layer 2 (Wings plane, strictly z-[12] behind Statue z-[20]): counter-shifts for depth separation
  const wingPlaneX = useTransform(smoothX, [-0.5, 0.5], [13, -13]);
  const wingPlaneY = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const leftWingFoldY = useTransform(smoothX, [-0.5, 0.5], [14, -6]);
  const rightWingFoldY = useTransform(smoothX, [-0.5, 0.5], [6, -14]);

  // Layer 3 (Statue body foreground, strictly z-[20] in front of Wings): moves with parallax
  const statueX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const statueY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  // Dynamic cast shadow falling from statue onto wings behind it (opposite to pointer light)
  const shadowOffsetX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
  const shadowOffsetY = useTransform(smoothY, [-0.5, 0.5], [10, -4]);
  const statueDropShadow = useMotionTemplate`drop-shadow(${shadowOffsetX}px ${shadowOffsetY}px 18px rgba(15, 23, 42, 0.24))`;

  // Dynamic specular sheen across marble drapery following pointer
  const sheenX = useTransform(smoothX, [-0.5, 0.5], ['15%', '85%']);
  const sheenY = useTransform(smoothY, [-0.5, 0.5], ['12%', '78%']);
  const marbleSheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX} ${sheenY}, rgba(255, 255, 255, 0.62) 0%, ${theme.bodyRim} 34%, transparent 66%)`;

  // Layer 4 (Foreground depth particles): strongest parallax
  const frontParticleX = useTransform(smoothX, [-0.5, 0.5], [-30, 30]);
  const frontParticleY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);

  // Floor contact shadow counter-shift
  const floorShadowX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!torchOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setTorchOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTorchOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [torchOpen]);

  return (
    <>
      {/* 2.5D Sculptural Stage (z-20: sits above back 3D Typography z-10 and below Dock z-30) */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center select-none ${paddingTopClass}`}
      >
        <div className={`pointer-events-none relative ${STAGE_SIZE_CLASS}`}>
          {/* Z-Plane 1 (z-[5]): Ambient Studio Aura Glow */}
          <motion.div
            aria-hidden="true"
            style={{
              x: reducedMotion ? 0 : auraX,
              y: reducedMotion ? 0 : auraY,
              background: theme.aura,
              transition: 'background 0.5s ease',
            }}
            animate={{
              scale: isHovered ? 1.09 : 1,
              opacity: isHovered ? 0.95 : 0.72,
            }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-[-8%] z-[5] rounded-full blur-2xl"
          />

          {/* Z-Plane 2 (z-[8]): Back Depth Particles (Behind Wings) */}
          {!reducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ x: auraX, y: auraY }}
              className="pointer-events-none absolute inset-0 z-[8]"
            >
              {DEPTH_PARTICLES.filter((p) => p.layer === 'back').map((p) => (
                <motion.span
                  key={p.id}
                  animate={{
                    y: [0, p.driftY, 0],
                    opacity: isHovered ? [0.22, 0.72, 0.22] : [0.12, 0.36, 0.12],
                    scale: [0.85, 1.15, 0.85],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute rounded-full blur-[1px]"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    backgroundColor: theme.particleColor,
                    transition: 'background-color 0.45s ease',
                  }}
                />
              ))}
            </motion.div>
          )}

          {/* Z-Plane 3 (z-[12]): Independent Articulated 2.5D Wings Plane (Strictly Behind Statue) */}
          <motion.div
            aria-hidden="true"
            style={{
              x: reducedMotion ? 0 : wingPlaneX,
              y: reducedMotion ? 0 : wingPlaneY,
              perspective: '1000px',
            }}
            className="pointer-events-none absolute inset-0 z-[12]"
          >
            {/* Left Wing — tucked cleanly behind left shoulder */}
            <motion.div
              style={{
                right: '48.2%',
                top: '11.5%',
                height: '52%',
                aspectRatio: '786 / 946',
                transformOrigin: '86% 64%',
                rotateY: reducedMotion ? 0 : leftWingFoldY,
              }}
              animate={
                reducedMotion
                  ? { rotateZ: -4, scale: isHovered ? 1.04 : 1 }
                  : {
                      rotateZ: isHovered ? [-6.5, -3.2, -6.5] : [-5.2, -2.4, -5.2],
                      scale: isHovered ? 1.06 : 1,
                    }
              }
              transition={{
                rotateZ: { duration: isHovered ? 4.2 : 5.6, repeat: Infinity, ease: 'easeInOut' },
                scale: { type: 'spring', stiffness: 180, damping: 20 },
              }}
              className="pointer-events-none absolute"
            >
              {/* Soft bottom feather fade mask removes hard PNG bottom crop */}
              <div className="relative h-full w-full" style={WING_BOTTOM_FEATHER_MASK}>
                <div
                  className="relative h-full w-full"
                  style={{ clipPath: LEFT_WING_CLEAN_CLIP }}
                >
                  <img
                    src="/assets/wing-left.png"
                    alt=""
                    draggable={false}
                    className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.12)]"
                  />
                  {/* Per-Wing Color / 4-Color Prism Tint */}
                  <div
                    className="absolute inset-0 mix-blend-multiply"
                    style={{
                      ...LEFT_WING_MASK,
                      background: theme.leftTint,
                      opacity: theme.tintOpacity,
                      transition: 'opacity 0.45s ease, background 0.45s ease',
                    }}
                  />
                  <div
                    className="absolute inset-0 mix-blend-color"
                    style={{
                      ...LEFT_WING_MASK,
                      background: theme.leftTint,
                      opacity: isHovered ? theme.tintOpacity * 0.85 : 0,
                      transition: 'opacity 0.45s ease, background 0.45s ease',
                    }}
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Wing — tucked cleanly behind right shoulder */}
            <motion.div
              style={{
                left: '47.6%',
                top: '10.8%',
                height: '52%',
                aspectRatio: '673 / 861',
                transformOrigin: '14% 64%',
                rotateY: reducedMotion ? 0 : rightWingFoldY,
              }}
              animate={
                reducedMotion
                  ? { rotateZ: 4, scale: isHovered ? 1.04 : 1 }
                  : {
                      rotateZ: isHovered ? [6.5, 3.2, 6.5] : [5.2, 2.4, 5.2],
                      scale: isHovered ? 1.06 : 1,
                    }
              }
              transition={{
                rotateZ: { duration: isHovered ? 4.2 : 5.6, repeat: Infinity, ease: 'easeInOut' },
                scale: { type: 'spring', stiffness: 180, damping: 20 },
              }}
              className="pointer-events-none absolute"
            >
              {/* Soft bottom feather fade mask removes hard PNG bottom crop */}
              <div className="relative h-full w-full" style={WING_BOTTOM_FEATHER_MASK}>
                <img
                  src="/assets/wing-right.png"
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.12)]"
                />
                {/* Per-Wing Color / 4-Color Prism Tint */}
                <div
                  className="absolute inset-0 mix-blend-multiply"
                  style={{
                    ...RIGHT_WING_MASK,
                    background: theme.rightTint,
                    opacity: theme.tintOpacity,
                    transition: 'opacity 0.45s ease, background 0.45s ease',
                  }}
                />
                <div
                  className="absolute inset-0 mix-blend-color"
                  style={{
                    ...RIGHT_WING_MASK,
                    background: theme.rightTint,
                    opacity: isHovered ? theme.tintOpacity * 0.85 : 0,
                    transition: 'opacity 0.45s ease, background 0.45s ease',
                  }}
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Ground Contact Shadow Beneath Statue (z-[15]) */}
          <motion.div
            aria-hidden="true"
            style={{
              x: reducedMotion ? 0 : floorShadowX,
              background:
                'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.24) 0%, rgba(15, 23, 42, 0.08) 46%, transparent 74%)',
            }}
            className="pointer-events-none absolute bottom-[2%] left-1/2 z-[15] h-5 w-[28%] -translate-x-1/2 rounded-full blur-sm"
          />

          {/* Z-Plane 4 (z-[20]): Statue Foreground Sculpture (Guaranteed in front of Wings) */}
          <motion.div
            style={{
              x: reducedMotion ? 0 : statueX,
              y: reducedMotion ? 0 : statueY,
              perspective: '1100px',
            }}
            className="pointer-events-none absolute inset-0 z-[20] flex items-center justify-center"
          >
            <motion.div
              style={{
                aspectRatio: '675 / 1829',
                rotateX: reducedMotion ? 0 : statueRotateX,
                rotateY: reducedMotion ? 0 : statueRotateY,
              }}
              className="pointer-events-none relative h-[93%] translate-x-[2.2%]"
            >
              {/* Marble Statue Cutout with Dynamic Directional Cast Shadow onto Wings */}
              <motion.img
                src="/assets/statue-no-base.png"
                alt="เทพีเสรีภาพติดปีกสีขาว MAG 7 THAI 2.5D"
                draggable={false}
                style={{
                  filter: reducedMotion
                    ? 'drop-shadow(0px 10px 18px rgba(15, 23, 42, 0.18))'
                    : statueDropShadow,
                }}
                className="h-full w-full object-contain"
              />

              {/* Pointer-Tracked Specular Marble Light Sweep */}
              <motion.div
                aria-hidden="true"
                style={{
                  ...STATUE_BODY_MASK,
                  background: marbleSheenBg,
                  opacity: isHovered ? 0.58 : 0.34,
                  transition: 'opacity 0.4s ease',
                }}
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              />

              {/* Subtle Brand Reflection Glow on Marble Drapery when a stock is hovered */}
              <div
                aria-hidden="true"
                style={{
                  ...STATUE_BODY_MASK,
                  background: theme.leftTint,
                  opacity: isHovered ? 0.14 : 0,
                  transition: 'opacity 0.45s ease, background 0.45s ease',
                }}
                className="pointer-events-none absolute inset-0 mix-blend-color"
              />

              {/* Warm Flickering Torch Flame Halo */}
              <motion.div
                aria-hidden="true"
                animate={
                  reducedMotion
                    ? { opacity: 0.72 }
                    : {
                        scale: [0.92, 1.12, 0.96, 1.08, 0.92],
                        opacity: [0.65, 0.92, 0.72, 0.88, 0.65],
                      }
                }
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[6px]"
                style={{
                  left: '11.5%',
                  top: '3.2%',
                  background: theme.torchGlow,
                  transition: 'background 0.45s ease',
                }}
              />
            </motion.div>
          </motion.div>

          {/* Z-Plane 5 (z-[25]): Foreground Depth Particles (In Front of Statue) */}
          {!reducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ x: frontParticleX, y: frontParticleY }}
              className="pointer-events-none absolute inset-0 z-[25]"
            >
              {DEPTH_PARTICLES.filter((p) => p.layer === 'front').map((p) => (
                <motion.span
                  key={p.id}
                  animate={{
                    y: [0, p.driftY, 0],
                    opacity: isHovered ? [0.18, 0.65, 0.18] : [0.08, 0.28, 0.08],
                    scale: [0.8, 1.2, 0.8],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute rounded-full"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    backgroundColor: theme.particleColor,
                    boxShadow: `0 0 10px ${theme.particleColor}66`,
                    transition: 'background-color 0.45s ease, box-shadow 0.45s ease',
                  }}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Sibling Overlay (z-40): Torch Interactive Hotspot & Daily Summary Popover (Always above Statue z-20 & Dock z-30) */}
      <div
        className={`pointer-events-none absolute inset-0 z-40 flex items-center justify-center select-none ${paddingTopClass}`}
      >
        <div className={`pointer-events-none relative ${STAGE_SIZE_CLASS}`}>
          <motion.div
            style={{
              x: reducedMotion ? 0 : statueX,
              y: reducedMotion ? 0 : statueY,
            }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="pointer-events-none relative h-[93%] translate-x-[2.2%]"
              style={{ aspectRatio: '675 / 1829' }}
            >
              <div
                ref={popoverRef}
                className="pointer-events-auto absolute z-50"
                style={{ left: '11.5%', top: '3.2%' }}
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

                      <MarketWatchlist
                        onSelectTicker={(ticker) => {
                          setTorchOpen(false);
                          navigate(`/stock/${ticker}`);
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
