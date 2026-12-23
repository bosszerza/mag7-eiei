import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { StockProfile, StockTicker } from '../types/stock';

const DOCK_LOGO_MAP: Record<StockTicker, string> = {
  NVDA: '/assets/logo-nvda.webp',
  AAPL: '/assets/lgo-aapl.webp',
  MSFT: '/assets/logo-msft.webp',
  GOOGL: '/assets/logo-googl.webp',
  AMZN: '/assets/logo-amzn.webp',
  META: '/assets/logo-meta.webp',
  TSLA: '/assets/logo-tsla.webp',
};

const CURTAIN_TINT_MAP: Record<StockTicker, string> = {
  NVDA: '#F3F8EB',
  AAPL: '#F4F5F7',
  MSFT: '#EEF8FD',
  GOOGL: '#F1F6FE',
  AMZN: '#FFF7EB',
  META: '#EFF5FE',
  TSLA: '#FDF1F3',
};

export interface TransitionState {
  phase: 'idle' | 'leaving' | 'entering';
  stock: StockProfile | null;
}

interface PageTransitionContextValue {
  transitionState: TransitionState;
  triggerStockTransition: (stock: StockProfile) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null,
);

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [transitionState, setTransitionState] = useState<TransitionState>({
    phase: 'idle',
    stock: null,
  });

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const triggerStockTransition = useCallback(
    (stock: StockProfile) => {
      if (transitionState.phase !== 'idle') return;
      clearTimers();

      const targetUrl = `/stock/${stock.ticker}`;
      setTransitionState({ phase: 'leaving', stock });

      // 0.35s curved curtain covers screen -> navigate -> 0.4s curtain sweeps up to reveal
      const t1 = window.setTimeout(() => {
        navigate(targetUrl);
        setTransitionState((prev) => ({
          ...prev,
          phase: 'entering',
        }));
      }, 350);

      const t2 = window.setTimeout(() => {
        setTransitionState({ phase: 'idle', stock: null });
      }, 760);

      timersRef.current.push(t1, t2);
    },
    [clearTimers, navigate, transitionState.phase],
  );

  return (
    <PageTransitionContext.Provider
      value={{
        transitionState,
        triggerStockTransition,
      }}
    >
      {children}
      <CurtainTransitionOverlay state={transitionState} />
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  const ctx = useContext(PageTransitionContext);
  if (!ctx) {
    throw new Error('usePageTransition must be used within PageTransitionProvider');
  }
  return ctx;
}

function CurtainTransitionOverlay({ state }: { state: TransitionState }) {
  const { phase, stock } = state;
  const showCurtain = phase !== 'idle' && stock !== null;

  return (
    <AnimatePresence>
      {showCurtain && stock && (
        <motion.div
          key="curtain-overlay"
          aria-hidden="true"
          initial={{
            y: '100%',
            borderTopLeftRadius: '45% 18%',
            borderTopRightRadius: '45% 18%',
          }}
          animate={
            phase === 'leaving'
              ? {
                  y: '0%',
                  borderTopLeftRadius: '0% 0%',
                  borderTopRightRadius: '0% 0%',
                  transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                }
              : {
                  y: '-105%',
                  borderBottomLeftRadius: '45% 16%',
                  borderBottomRightRadius: '45% 16%',
                  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                }
          }
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="pointer-events-none fixed inset-0 z-[90] flex flex-col items-center justify-center shadow-2xl"
          style={{
            backgroundColor: CURTAIN_TINT_MAP[stock.ticker] ?? '#FAF9F6',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 14 }}
            animate={
              phase === 'leaving'
                ? { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, delay: 0.06 } }
                : { opacity: 0, scale: 0.94, y: -18, transition: { duration: 0.18 } }
            }
            className="flex flex-col items-center gap-3"
          >
            <img
              src={DOCK_LOGO_MAP[stock.ticker]}
              alt={stock.ticker}
              className="h-20 w-20 object-contain drop-shadow-[0_12px_24px_rgba(15,23,42,0.16)]"
            />
            <span
              className="font-display text-2xl font-black tracking-[0.14em] uppercase"
              style={{
                color: stock.ticker === 'MSFT' ? '#0F172A' : stock.brandColor,
              }}
            >
              {stock.ticker}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
