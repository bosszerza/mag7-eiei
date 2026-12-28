import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { MOTION_EASE } from './stockTheme';

export interface ParsedMetric {
  prefix: string;
  value: number;
  decimals: number;
  suffix: string;
}

/**
 * Parses formatted financial strings like "$3.51T", "46.2x", "+94% YoY", "$0.81"
 * into numeric animation parts while preserving prefix & suffix verbatim.
 */
export function parseMetricString(raw: string): ParsedMetric | null {
  const match = raw.trim().match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const value = parseFloat(numStr);
  if (Number.isNaN(value)) return null;
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  return { prefix, value, decimals, suffix };
}

interface RollingNumberProps {
  value: number;
  /** Optional starting value; when omitted, animates from previous value or 0 */
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  duration?: number;
  /** If true, waits until scrolled into view before starting */
  triggerOnView?: boolean;
  /** Changes (e.g. stock.ticker) re-trigger the rolling animation */
  resetKey?: string | number;
  className?: string;
}

export function RollingNumber({
  value,
  from,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = ',',
  duration = 0.55,
  triggerOnView = true,
  resetKey,
  className = '',
}: RollingNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const shouldAnimate = triggerOnView ? isInView : true;

  const formatValue = (num: number) => {
    const fixed = num.toFixed(decimals);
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

    if (!shouldAnimate) {
      node.textContent = formatValue(from ?? 0);
      return;
    }

    const startVal =
      from !== undefined
        ? from
        : prevValueRef.current !== null && prevValueRef.current !== value
          ? prevValueRef.current
          : 0;

    prevValueRef.current = value;

    if (prefersReduced || startVal === value) {
      node.textContent = formatValue(value);
      return;
    }

    node.textContent = formatValue(startVal);
    const controls = animate(startVal, value, {
      duration,
      ease: MOTION_EASE,
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = formatValue(latest);
        }
      },
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, from, decimals, prefix, suffix, separator, duration, shouldAnimate, resetKey]);

  return (
    <span ref={ref} className={`tabular-nums-financial ${className}`}>
      {formatValue(value)}
    </span>
  );
}

interface RollingMetricTextProps {
  raw: string;
  resetKey?: string | number;
  duration?: number;
  triggerOnView?: boolean;
  className?: string;
}

/**
 * Convenience wrapper that animates any formatted financial metric string.
 */
export function RollingMetricText({
  raw,
  resetKey,
  duration = 0.55,
  triggerOnView = true,
  className = '',
}: RollingMetricTextProps) {
  const parsed = parseMetricString(raw);
  if (!parsed) {
    return <span className={`tabular-nums-financial ${className}`}>{raw}</span>;
  }

  return (
    <RollingNumber
      value={parsed.value}
      from={0}
      decimals={parsed.decimals}
      prefix={parsed.prefix}
      suffix={parsed.suffix}
      duration={duration}
      triggerOnView={triggerOnView}
      resetKey={resetKey}
      className={className}
    />
  );
}
