import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { StockProfile } from '../types/stock';

interface StockCardProps {
  stock: StockProfile;
  index: number;
  side: 'left' | 'right';
  compact?: boolean;
  isAnyHovered: boolean;
  isHovered: boolean;
  onHoverStart: (stock: StockProfile) => void;
  onHoverEnd: () => void;
}

export function StockCard({
  stock,
  index,
  side,
  compact = false,
  isAnyHovered,
  isHovered,
  onHoverStart,
  onHoverEnd,
}: StockCardProps) {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });

  // 3D Perspective Tilt with smooth Spring Physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 250,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 250,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(normX);
    mouseY.set(normY);
    setGlarePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleMouseEnter = () => {
    onHoverStart(stock);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    onHoverEnd();
  };

  const dimmed = isAnyHovered && !isHovered;

  return (
    <motion.div
      initial={{ opacity: 0, x: side === 'left' ? -24 : 24, y: 8 }}
      animate={{
        opacity: dimmed ? 0.68 : 1,
        x: 0,
        y: isHovered ? -4 : 0,
      }}
      transition={{
        opacity: { duration: 0.25 },
        y: { type: 'spring', stiffness: 320, damping: 24 },
        x: { duration: 0.55, delay: 0.06 + index * 0.07, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{ perspective: 1000 }}
      className="w-full"
    >
      <motion.div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/stock/${stock.ticker}`)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/stock/${stock.ticker}`);
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          borderColor: isHovered ? `${stock.brandColor}70` : 'rgba(226, 232, 240, 0.85)',
          boxShadow: isHovered
            ? `0 18px 42px -10px ${stock.brandColor}42, 0 0 26px 2px ${stock.brandColor}24, 0 0 0 1.5px ${stock.brandColor}45`
            : '0 2px 6px rgba(15, 23, 42, 0.03), 0 12px 30px -12px rgba(15, 23, 42, 0.08)',
        }}
        className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white/95 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
          compact ? 'px-7 py-5' : 'px-7 py-6'
        }`}
      >
        {/* Subtle cursor specular reflection */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(260px circle at ${glarePos.x}% ${glarePos.y}%, ${stock.brandColor}16, transparent 70%)`,
          }}
        />

        {/* Micro-interaction #3: Subtle Pulse Dot + "อัปเดตวันนี้" */}
        {stock.hasUpdateToday && (
          <div className="absolute top-3 right-4 z-20 flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-0.5 shadow-2xs backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-medium tracking-tight text-slate-600">
              อัปเดตวันนี้
            </span>
          </div>
        )}

        {/* Default Clean State: Left Ticker + Short Name, Right Authentic SVG Logo */}
        <div
          className="relative z-10 flex items-center justify-between gap-4"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="min-w-0 flex-1">
            <span className="block font-display text-3xl leading-none font-bold tracking-tight text-slate-900 sm:text-[32px]">
              {stock.ticker}
            </span>
            <p className="mt-1 truncate text-base font-medium text-slate-500">
              {stock.shortName}
            </p>
          </div>

          <div
            className={`flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
              stock.hasUpdateToday ? 'mt-3' : ''
            }`}
          >
            <img
              src={stock.logoPath}
              alt={`${stock.name} logo`}
              className="h-14 w-14 object-contain sm:h-15 sm:w-15"
              draggable={false}
            />
          </div>
        </div>

        {/* Micro-interaction #1: Hover Reveal 1-line AI News Summary */}
        <AnimatePresence initial={false}>
          {isHovered && (
            <motion.div
              key="teaser"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="relative z-10 overflow-hidden"
            >
              <div className="flex items-center gap-1.5 border-t border-slate-100 pt-2.5 text-xs font-medium text-slate-600">
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: stock.brandColor }}
                />
                <span className="truncate">{stock.hoverTeaser}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
