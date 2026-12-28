import { useCallback, useEffect, useState } from 'react';
import { useMotionValue, useSpring, type MotionValue } from 'framer-motion';

export interface ParallaxStageControls {
  /** Smoothed normalized horizontal pointer offset in [-0.5, 0.5] */
  smoothX: MotionValue<number>;
  /** Smoothed normalized vertical pointer offset in [-0.5, 0.5] */
  smoothY: MotionValue<number>;
  /** Whether reduced motion or coarse touch pointer is active */
  reducedMotion: boolean;
  isTouchDevice: boolean;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
}

/**
 * 60fps spring-smoothed pointer parallax controller backed by Framer Motion values.
 * Triggers zero React re-renders during mouse movement.
 */
export function useParallaxStage(): ParallaxStageControls {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, {
    stiffness: 85,
    damping: 22,
    mass: 0.72,
  });

  const smoothY = useSpring(rawY, {
    stiffness: 85,
    damping: 22,
    mass: 0.72,
  });

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseMq = window.matchMedia('(pointer: coarse)');

    const sync = () => {
      setReducedMotion(motionMq.matches);
      setIsTouchDevice(coarseMq.matches);
    };

    sync();
    motionMq.addEventListener('change', sync);
    coarseMq.addEventListener('change', sync);
    return () => {
      motionMq.removeEventListener('change', sync);
      coarseMq.removeEventListener('change', sync);
    };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      rawX.set(nx);
      rawY.set(ny);
    },
    [rawX, rawY, reducedMotion],
  );

  const onPointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return {
    smoothX,
    smoothY,
    reducedMotion,
    isTouchDevice,
    onPointerMove,
    onPointerLeave,
  };
}
