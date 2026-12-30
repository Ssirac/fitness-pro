import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, LayoutGrid, ListChecks, PlayCircle, Repeat, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Exercise } from "../types";
import ExerciseImage from "./ExerciseImage";
import GoalEditor from "./GoalEditor";
import { isTimed } from "../lib/kind";
import ExerciseHistory from "./ExerciseHistory";
import { compareOf } from "../data/wrong";
import { videoOf } from "../data/videos";
import { youtubeOf } from "../data/youtube";
import ProVideo from "./ProVideo";
import ExercisePlayer from "./ExercisePlayer";
import { SHOWN } from "../data/exercises";
import { related } from "../lib/related";

export default function ExerciseModal({ ex, onClose, onOpen }: { ex: Exercise | null; onClose: () => void; onOpen: (id: string) => void }) {
  const [view, setView] = useState<"demo" | "pro">("demo");
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { setView("demo"); if (panel.current) panel.current.scrollTop = 0; }, [ex?.id]);
  const similar = useMemo(() => (ex ? related(ex, SHOWN) : []), [ex]);
  const pro = ex ? youtubeOf(ex.id) : undefined;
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
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-label={ex.name} onClick={e => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: .98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0 }}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-card sm:max-w-3xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2.5">
              {pro ? (
                <div className="flex gap-1 rounded-xl bg-card2 p-1" role="group" aria-label="Göstərmə növü">
                  {([["demo", "Animasiya", Repeat], ["pro", "Peşəkar video", PlayCircle]] as const).map(([k, label, Icon]) => (
                    <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${view === k ? "btn-grad" : "text-mut hover:text-tx"}`}><Icon size={14} /> {label}</button>
                  ))}
                </div>
              ) : <span className="text-xs font-bold uppercase tracking-widest text-mut">{ex.group}</span>}
              <button autoFocus onClick={onClose} aria-label="Bağla" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-card2 text-tx hover:border-acc"><X size={18} /></button>
            </div>
            {pro && view === "pro" ? <ProVideo key={ex.id} id={pro.id} channel={pro.channel} name={ex.name} /> : videoOf(ex.id) ? <ExercisePlayer key={ex.id} clip={videoOf(ex.id)!} name={ex.name} compare={compareOf(ex.id)} /> : <ExerciseImage ex={ex} className="w-full" eager />}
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
                    <li key={i} className="flex gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-acc/25 text-xs font-bold text-acc2">{i + 1}</span><span className="text-tx">{s}</span></li>
                  ))}
                </ol>
              </section>
              <section>
                <h3 className="mb-2 flex items-center gap-2 font-bold text-amber-400"><AlertTriangle size={18} /> Tipik səhvlər</h3>
                <ul className="space-y-1.5 text-sm text-mut">{ex.mistakes.map(m => <li key={m} className="flex gap-2"><span className="text-amber-400">•</span>{m}</li>)}</ul>
              </section>
              {!isTimed(ex.group) && <GoalEditor exId={ex.id} name={ex.name} />}
              <ExerciseHistory exId={ex.id} />
              {similar.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-2 font-bold text-acc2"><LayoutGrid size={18} /> Oxşar hərəkətlər</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {similar.map(s => (
                      <button key={s.id} onClick={() => onOpen(s.id)} className="overflow-hidden rounded-xl border border-line bg-card2 text-left transition hover:border-acc/60">
                        <img src={videoOf(s.id)?.poster ?? s.frames[0]} alt="" loading="lazy" decoding="async" className="aspect-video w-full bg-stage object-cover" />
                        <span className="block p-2.5"><span className="block text-xs font-bold leading-tight text-tx">{s.name}</span><span className="mt-0.5 block text-[11px] text-mut">{s.equipment}</span></span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {pro && view === "pro" ? (
                <p className="text-[11px] text-mut">Video: {pro.channel}, <a className="underline" href={`https://www.youtube.com/watch?v=${pro.id}`} target="_blank" rel="noopener noreferrer">YouTube-da aç</a>. İzah ingilis dilindədir.</p>
              ) : videoOf(ex.id) ? (
                <p className="text-[11px] text-mut">3D animasiya: <a className="underline" href="https://github.com/alejacre/open-exercise-animations" target="_blank" rel="noopener noreferrer">open-exercise-animations</a> (CC0) və onun modeli əsasında hazırlananlar</p>
              ) : <p className="text-[11px] text-mut">Şəkil: {ex.source === "repdb" ? <>Exercise data by <a className="underline" href="https://repdb.co" target="_blank" rel="noopener noreferrer">RepDB (repdb.co)</a></> : <>free-exercise-db (ictimai domen)</>}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
