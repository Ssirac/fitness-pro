import { useCallback, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import InstallCard from "./InstallCard";
import Sheet from "./Sheet";
import { BarChart3, MoreHorizontal, ClipboardList, Dumbbell, Plus, GalleryHorizontal, LayoutDashboard, Library, Settings, Share2 } from "lucide-react";
import type { Page } from "../types";

const NAV: { id: Page; label: string; noTab?: string; /* not in the bottom bar: shown under "Daha çox" with this hint */ icon: typeof Dumbbell }[] = [
  { id: "dashboard", label: "Panel", icon: LayoutDashboard },
  { id: "workout", label: "Məşq", icon: Dumbbell },
  { id: "builder", label: "Proqram yarat", noTab: "Məqsədinə görə və ya əl ilə", icon: ClipboardList },
  { id: "gallery", label: "Hərəkətlər", icon: GalleryHorizontal },
  { id: "library", label: "Əlavə", noTab: "Əlavə məşq üçün hərəkət seç", icon: Library },
  { id: "programs", label: "Proqramlarım", noTab: "Saxla və dostunla paylaş", icon: Share2 },
  { id: "progress", label: "İrəliləyiş", icon: BarChart3 },
  { id: "settings", label: "Ayarlar", noTab: "Taymer, ehtiyat nüsxə, tema", icon: Settings }
];

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl btn-grad"><Dumbbell size={22} /></div>
      <div className="leading-none"><div className="text-lg font-black tracking-[.14em]">FITNESS <span className="text-acc2">PRO</span></div><div className="mt-1 text-[10px] uppercase tracking-widest text-mut">Həftəlik proqram</div></div>
    </div>
  );
}

export default function Layout({ page, onNav, children }: { page: Page; onNav: (p: Page) => void; children: ReactNode }) {
  const [more, setMore] = useState(false), closeMore = useCallback(() => setMore(false), []);
  const inMore = NAV.some(n => n.noTab && n.id === page);
  return (
    <div className="min-h-screen lg:pl-64">
      <a href="#main" className="sr-only z-[100] rounded-lg bg-acc px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Əsas məzmuna keç</a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-card p-5 lg:flex">
        <Logo />
        <nav className="mt-10 space-y-1" aria-label="Əsas menyu">
          {NAV.map(n => (
            <button key={n.id} onClick={() => onNav(n.id)} aria-current={page === n.id ? "page" : undefined}
              className={`relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${page === n.id ? "text-white" : "text-mut hover:bg-card2 hover:text-tx"}`}>
              {page === n.id && <motion.span layoutId="side-pill" className="absolute inset-0 -z-0 rounded-xl btn-grad" />}
              <n.icon size={19} className="relative" /><span className="relative">{n.label}</span>
            </button>
          ))}
        </nav>
        <p className="mt-auto text-[11px] leading-relaxed text-mut">Ağıllı məşq et. Yaxşı dincəl.<br />İrəliləyiş bu cihazda saxlanılır.</p>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg px-4 py-3 lg:hidden">
        <Logo />
        <button onClick={() => onNav("builder")} aria-label="Proqram yarat" aria-current={page === "builder" ? "page" : undefined}
          className="flex shrink-0 items-center gap-1.5 rounded-xl btn-grad px-3 py-2 text-xs font-bold"><Plus size={16} /> Proqram yarat</button>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-10">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 lg:hidden" aria-label="Əsas menyu">
        {NAV.filter(n => !n.noTab).map(n => (
          <button key={n.id} onClick={() => onNav(n.id)} aria-current={page === n.id ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-semibold ${page === n.id ? "text-acc2" : "text-mut"}`}>
            <span className={`grid h-8 w-10 place-items-center rounded-full transition ${page === n.id ? "bg-acc/25" : ""}`}><n.icon size={20} /></span>{n.label}
          </button>
        ))}
        <button onClick={() => setMore(true)} aria-haspopup="dialog" aria-expanded={more} className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-semibold ${inMore ? "text-acc2" : "text-mut"}`}>
          <span className={`grid h-8 w-10 place-items-center rounded-full transition ${inMore ? "bg-acc/25" : ""}`}><MoreHorizontal size={20} /></span>Daha çox
        </button>
      </nav>
      <AnimatePresence>
        {more && (
          <Sheet title="Daha çox" onClose={closeMore}>
            <ul className="space-y-2">{NAV.filter(n => n.noTab).map(n => (
              <li key={n.id}><button onClick={() => { closeMore(); onNav(n.id); }} aria-current={page === n.id ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left ${page === n.id ? "border-acc bg-acc/15" : "border-line bg-card2"}`}>
                <n.icon size={20} className="shrink-0 text-acc2" /><span><span className="block text-sm font-bold">{n.label}</span><span className="block text-xs text-mut">{n.noTab}</span></span></button></li>))}</ul>
            <div className="mt-4 border-t border-line pt-4"><InstallCard /></div>
          </Sheet>
        )}
      </AnimatePresence>
    </div>
  );
}
