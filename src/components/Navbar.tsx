import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, ShieldCheck, Layers, Cpu } from 'lucide-react';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [aboutOpen, setAboutOpen] = useState(false);

  const isHome = location.pathname === '/';

  const handleSectionLink = (sectionId: string) => {
    if (location.pathname.startsWith('/stock/')) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(`/stock/NVDA#${sectionId}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Left: Brand Logo */}
          <Link
            to="/"
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
              <span className="font-display text-sm font-bold tracking-tight">M7</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-[0.12em] text-slate-900">
                MAG 7 THAI
              </span>
              <span className="mt-0.5 text-[10px] font-medium tracking-wider text-slate-400">
                VISUAL STOCK PORTAL
              </span>
            </div>
          </Link>

          {/* Center: Main Title */}
          <div className="hidden items-center gap-2 md:flex">
            <span className="font-display text-[15px] font-semibold tracking-tight text-slate-800">
              หุ้น 7 นางฟ้า
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500">
              Magnificent Seven
            </span>
          </div>

          {/* Right: Navigation Menu */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/"
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                isHome
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              หน้าแรก
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('ai-news')}
              className="hidden cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex sm:items-center sm:gap-1.5 sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              สรุปข่าว AI
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('revenue-mix')}
              className="hidden cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:inline-flex lg:text-sm"
            >
              ข้อมูลพื้นฐาน
            </button>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
            >
              เกี่ยวกับเรา
            </button>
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
