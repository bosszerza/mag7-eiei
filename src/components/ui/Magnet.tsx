import { useEffect, useRef, useState, type ReactNode } from 'react';

interface MagnetProps {
  children: ReactNode;
  /** Extra detection radius around the element in px */
  padding?: number;
  /** Higher value = subtler pull */
  magnetStrength?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * React Bits-style Magnet wrapper: gently pulls its child toward the cursor
 * using GPU-accelerated transform with smooth spring return.
 */
export function Magnet({
  children,
  padding = 72,
  magnetStrength = 10,
  disabled = false,
  className = '',
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled) {
      setIsActive(false);
      setPosition({ x: 0, y: 0 });
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const el = wrapperRef.current;
      if (!el) return;

      const { left, top, width, height } = el.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;

      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < width / 2 + padding && distY < height / 2 + padding) {
        setIsActive(true);
        const offsetX = (e.clientX - centerX) / magnetStrength;
        const offsetY = (e.clientY - centerY) / magnetStrength;
        setPosition({ x: offsetX, y: offsetY });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, magnetStrength, disabled]);

  const transitionStyle = isActive
    ? 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)'
    : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      ref={wrapperRef}
      className={className}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      <div
        style={{
          transform: `translate3d(${position.x.toFixed(2)}px, ${position.y.toFixed(2)}px, 0)`,
          transition: transitionStyle,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}
