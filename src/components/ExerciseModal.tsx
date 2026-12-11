import { useEffect } from "react";
import { AlertTriangle, ListChecks, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Exercise } from "../types";
import ExerciseImage from "./ExerciseImage";
import ExerciseHistory from "./ExerciseHistory";
import { videoOf } from "../data/videos";

export default function ExerciseModal({ ex, onClose }: { ex: Exercise | null; onClose: () => void }) {
  useEffect(() => {
    if (!ex) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [ex, onClose]);

  return (
    <AnimatePresence>
      {ex && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={ex.name} onClick={e => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: .98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-card sm:max-w-3xl sm:rounded-3xl">
            <div className="relative">
              <ExerciseImage ex={ex} className="w-full" eager controls />
              <button autoFocus onClick={onClose} aria-label="Bağla" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white"><X size={20} /></button>
            </div>
            <div className="space-y-5 p-5 sm:p-7">
              <div>
                <h2 className="text-2xl font-extrabold">{ex.name}</h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full btn-grad px-3 py-1 font-bold">{ex.target}</span>
                  {ex.secondary.map(s => <span key={s} className="rounded-full border border-line bg-card2 px-3 py-1 text-mut">{s}</span>)}
                  <span className="rounded-full border border-line px-3 py-1 text-mut">{ex.equipment}</span>
                </div>
              </div>
              <section>
                <h3 className="mb-2 flex items-center gap-2 font-bold text-acc2"><ListChecks size={18} /> Necə icra olunur</h3>
                <ol className="space-y-2">
                  {ex.instructions.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-acc/25 text-xs font-bold text-acc2">{i + 1}</span><span className="text-tx/90">{s}</span></li>
                  ))}
                </ol>
              </section>
              <section>
                <h3 className="mb-2 flex items-center gap-2 font-bold text-amber-400"><AlertTriangle size={18} /> Tipik səhvlər</h3>
                <ul className="space-y-1.5 text-sm text-mut">{ex.mistakes.map(m => <li key={m} className="flex gap-2"><span className="text-amber-400">•</span>{m}</li>)}</ul>
              </section>
              <ExerciseHistory exId={ex.id} />
              {videoOf(ex.id) ? (
                <p className="text-[11px] text-mut">Video: {videoOf(ex.id)!.author}, <a className="underline" href={videoOf(ex.id)!.page} target="_blank" rel="noopener noreferrer">wger.de</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (kiçildilib, səs çıxarılıb)</p>
              ) : <p className="text-[11px] text-mut">Şəkil: {ex.source === "repdb" ? <>Exercise data by <a className="underline" href="https://repdb.co" target="_blank" rel="noopener noreferrer">RepDB (repdb.co)</a></> : <>free-exercise-db (ictimai domen)</>}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
