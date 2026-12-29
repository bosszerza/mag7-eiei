import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShieldCheck, Layers, Cpu } from 'lucide-react';
import { ALL_STOCKS, STOCKS_DATA } from '../data/stocks';
import type { StockTicker } from '../types/stock';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [aboutOpen, setAboutOpen] = useState(false);

  const isHome = location.pathname === '/';
  const stockMatch = location.pathname.match(/^\/stock\/([^/]+)$/i);
  const activeStock = stockMatch
    ? STOCKS_DATA[stockMatch[1].toUpperCase() as StockTicker]
    : undefined;
  const activeExhibitionNum = activeStock
    ? String(
        ALL_STOCKS.findIndex((s) => s.ticker === activeStock.ticker) + 1,
      ).padStart(2, '0')
    : null;

  const handleSectionLink = (sectionId: string) => {
    if (location.pathname === '/') {
      const targetId =
        sectionId === 'ai-news'
          ? 'brief'
          : sectionId === 'revenue-mix'
            ? 'context'
            : sectionId;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      navigate(`/#${sectionId}`);
      return;
    }
    if (location.pathname.startsWith('/stock/')) {
      navigate(`${location.pathname}#${sectionId}`);
      return;
    }
    navigate(`/#${sectionId}`);
  };

  const handleHomeClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/60 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Left: Pure Typographic Wordmark + Subtle Miniature Liberty Icon */}
          <Link
            to="/"
            onClick={handleHomeClick}
            className="group flex items-center gap-2 focus:outline-none"
          >
            <img
              src="/images/liberty-wings.png"
              alt="MAG 7 THAI"
              className="h-7 w-auto object-contain opacity-90 transition-transform duration-200 group-hover:scale-105"
              draggable={false}
            />
            <span className="font-display text-lg font-bold tracking-[0.06em] text-slate-900 transition-opacity group-hover:opacity-80 sm:text-xl">
              MAG{' '}
              <span className="bg-gradient-to-b from-slate-500 via-amber-500 to-slate-600 bg-clip-text font-extrabold text-transparent">
                7
              </span>{' '}
              THAI
            </span>
          </Link>

          {/* Center: Main Heading on Home, Clean Exhibition Subtitle on Stock Detail */}
          <div className="hidden items-center md:flex">
            {activeStock ? (
              <p className="flex items-center gap-2 text-xs text-slate-500 lg:text-[13px]">
                <span className="font-display font-bold text-slate-900">
                  หุ้น 7 นางฟ้า (Magnificent Seven)
                </span>
                <span className="text-slate-300">—</span>
                <span className="tabular-nums-financial text-[11px] font-medium tracking-[0.12em] text-slate-400 uppercase">
                  EXHIBITION {activeExhibitionNum} • {activeStock.ticker}
                </span>
              </p>
            ) : (
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
                หุ้น 7 นางฟ้า (Magnificent Seven)
              </h1>
            )}
          </div>

          {/* Right: Minimalist Navigation Menu with Dot Separators */}
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              onClick={handleHomeClick}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors sm:text-sm ${
                isHome
                  ? 'font-semibold text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              หน้าแรก
            </Link>

            <span aria-hidden="true" className="hidden text-xs text-slate-300 sm:inline">
              •
            </span>

            <button
              type="button"
              onClick={() => handleSectionLink('ai-news')}
              className="hidden cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 sm:inline-flex sm:text-sm"
            >
              สรุปข่าว AI
            </button>

            <span aria-hidden="true" className="hidden text-xs text-slate-300 lg:inline">
              •
            </span>

            <button
              type="button"
              onClick={() => handleSectionLink('revenue-mix')}
              className="hidden cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 lg:inline-flex lg:text-sm"
            >
              ข้อมูลพื้นฐาน
            </button>

            <span aria-hidden="true" className="text-xs text-slate-300">
              •
            </span>

            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 sm:text-sm"
            >
              เกี่ยวกับเรา
            </button>

            {activeStock && (
              <span className="ml-1 hidden items-center gap-1.5 rounded-full bg-emerald-50/90 px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wider text-emerald-700 uppercase sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                LIVE
              </span>
            )}
          </nav>
        </div>
      </header>

      {/* About / Compliance Modal */}
      <AnimatePresence>
        {aboutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-sm"
            onClick={() => setAboutOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="relative w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 font-display text-sm font-bold text-white">
                  M7
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    เกี่ยวกับ MAG 7 THAI
                  </h2>
                  <p className="text-xs text-slate-500">
                    พอร์ทัลภาษาไทยสำหรับศึกษาหุ้นเทคโนโลยีสหรัฐฯ 7 นางฟ้า
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-slate-600">
                <div className="flex gap-3 rounded-2xl bg-slate-50 p-3.5">
                  <Layers className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
                  <div>
                    <p className="font-semibold text-slate-900">Visual Storytelling อ่านง่ายในหน้าเดียว</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      สรุปโครงสร้างรายได้ 4 ไตรมาสล่าสุด และภาพรวมธุรกิจของ NVDA, AAPL, MSFT, GOOGL, AMZN, META และ TSLA แบบไม่รกตา
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-2xl bg-slate-50 p-3.5">
                  <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
                  <div>
                    <p className="font-semibold text-slate-900">AI ย่อยข่าวเชื่อมโยงสัดส่วนรายได้</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      คัดกรองประเด็นสำคัญจากข่าวต่างประเทศมาแปลและวิเคราะห์เชิงข้อเท็จจริงว่ากระทบต่อกลุ่มรายได้หลักใดของบริษัท
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold text-amber-950">ข้อกำหนดด้านการศึกษา (Disclaimer)</p>
                    <p className="mt-0.5 text-xs text-amber-900/90">
                      ข้อกำหนด: ข้อมูลเพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำหรือชี้นำการลงทุนแต่อย่างใด (ข้อมูลตัวเลขในเวอร์ชันต้นแบบ Phase 1 เป็นข้อมูลจำลองเพื่อสาธิตอินเทอร์เฟซ)
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
