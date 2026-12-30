import { lazy, Suspense, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import type { Page } from "./types";
import Layout from "./components/Layout";
import Onboarding from "./components/Onboarding";
import SharedProgram from "./components/SharedProgram";
import ExerciseModal from "./components/ExerciseModal";
import Dashboard from "./pages/Dashboard";
import Workout from "./pages/Workout";
const Builder = lazy(() => import("./pages/Builder"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Library = lazy(() => import("./pages/Library"));
const Programs = lazy(() => import("./pages/Programs"));
const Progress = lazy(() => import("./pages/Progress"));
const Settings = lazy(() => import("./pages/Settings"));
import { EX_MAP } from "./data/exercises";
import { currentDay } from "./lib/progress";
import { rememberPage, returnPage } from "./lib/stale";

export default function App() {
  const [page, setPage] = useState<Page>(() => { try { return returnPage(sessionStorage, Date.now()) ?? "dashboard"; } catch { return "dashboard"; } });
  const [dayId, setDayId] = useState<string>(() => currentDay().day.id);
  const [openEx, setOpenEx] = useState<string | null>(null);

  const nav = (p: Page) => { rememberPage(p); setPage(p); window.scrollTo({ top: 0 }); };
  const openDay = (id: string) => { setDayId(id); nav("workout"); };

  return (
    <MotionConfig reducedMotion="user"><Layout page={page} onNav={nav}>
      <AnimatePresence mode="wait">
        <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          <Suspense fallback={<p className="py-20 text-center text-mut" role="status">Yüklənir…</p>}>
          {page === "dashboard" && <Dashboard onOpenDay={openDay} onOpenEx={setOpenEx} onReady={() => nav("programs")} />}
          {page === "workout" && <Workout dayId={dayId} onDay={setDayId} onOpenEx={setOpenEx} />}
          {page === "builder" && <Builder onOpenEx={setOpenEx} onOpenDay={openDay} onPrograms={() => nav("programs")} />}
          {page === "gallery" && <Gallery onOpenEx={setOpenEx} />}
          {page === "library" && <Library onOpenEx={setOpenEx} />}
          {page === "programs" && <Programs onStart={() => openDay("extra")} onOpenDay={openDay} />}
          {page === "progress" && <Progress onOpenEx={setOpenEx} />}
          {page === "settings" && <Settings />}
          </Suspense>
        </motion.div>
      </AnimatePresence>
      <Onboarding onDone={() => openDay("")} /* the new week is not in place yet; the workout page falls back to today */ />
      <SharedProgram onAdded={() => nav("programs")} />
      <ExerciseModal ex={openEx ? EX_MAP[openEx] : null} onClose={() => setOpenEx(null)} onOpen={setOpenEx} />
    </Layout></MotionConfig>
  );
}
