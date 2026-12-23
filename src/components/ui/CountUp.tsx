import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  className?: string;
}

/**
 * React Bits-style CountUp component (zero re-render direct DOM updates for silky 60fps).
 */
export function CountUp({
  to,
  from = 0,
  duration = 0.65,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = ',',
  className = '',
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const formatValue = (val: number) => {
    const fixed = val.toFixed(decimals);
    if (!separator) return `${prefix}${fixed}${suffix}`;
    const [intPart, decPart] = fixed.split('.');
    const withSep = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    return `${prefix}${decPart !== undefined ? `${withSep}.${decPart}` : withSep}${suffix}`;
  };

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || from === to) {
      node.textContent = formatValue(to);
      return;
    }

    node.textContent = formatValue(from);
    const controls = animate(from, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = formatValue(latest);
        }
      },
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, duration, decimals, prefix, suffix, separator]);

  return (
    <span ref={ref} className={className}>
      {formatValue(to)}
    </span>
  );
}
