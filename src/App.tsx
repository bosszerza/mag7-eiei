import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { StockDetailPage } from './pages/StockDetailPage';
import {
  PageTransitionProvider,
  usePageTransition,
} from './context/PageTransitionContext';

function AnimatedRoutes() {
  const location = useLocation();
  const { transitionState } = usePageTransition();
  const routeKey = location.pathname === '/' ? 'home' : 'stock-detail';
  const isCustomTransition = transitionState.phase !== 'idle';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        initial={isCustomTransition ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          isCustomTransition
            ? { opacity: 1, transition: { duration: 0.01 } }
            : { opacity: 0, y: -6, transition: { duration: 0.2 } }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/stock/:ticker" element={<StockDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PageTransitionProvider>
        <div className="min-h-screen bg-white text-slate-900">
          <Navbar />
          <AnimatedRoutes />
        </div>
      </PageTransitionProvider>
    </BrowserRouter>
  );
}
