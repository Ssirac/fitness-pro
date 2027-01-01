import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search, Star, X, PlayCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MUSCLES, SHOWN } from "../data/exercises";
import { LIBRARY as ALL } from "../data/library";
import { EXTRA_DAY, EXTRA_ID } from "../data/program";
import type { Exercise } from "../types";
import { defaultReps, EQUIPMENT, equipmentOf } from "../lib/kind";
import { finder } from "../lib/search";
import { useStore } from "../store";
import { useRemoveItem } from "../undo";
import ExerciseImage from "../components/ExerciseImage";
import VideoBadge from "../components/VideoBadge";
import { youtubeOf } from "../data/youtube";

const LIBRARY = ALL.filter(e => SHOWN.includes(e));

const uid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function AddSheet({ ex, onClose, onAdded }: { ex: Exercise; onClose: () => void; onAdded: (msg: string) => void }) {
  const { dispatch } = useStore();
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(defaultReps(ex.group));
  const invalid = reps.trim().length === 0 || reps.length > 14;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  const add = () => {
    dispatch({ t: "addItem", dayId: EXTRA_ID, item: { uid: uid(), exId: ex.id, sets, reps: reps.trim(), section: ex.group === "Qarın" ? "abs" : "main" } });
    onAdded(`${ex.name} — Əlavə məşqə əlavə edildi`); onClose();
  };
  return (
    <motion.div className="fixed inset-0 z-[90] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-label="Əlavə məşqə əlavə et" onClick={e => e.stopPropagation()} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="w-full rounded-t-3xl border border-line bg-card p-5 sm:max-w-md sm:rounded-3xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div><div className="text-xs font-bold uppercase tracking-wider text-acc2">Əlavə məşqə əlavə et</div><h2 className="text-xl font-extrabold">{ex.name}</h2><div className="text-xs text-mut">{ex.group} · {ex.target}</div></div>
          <button onClick={onClose} aria-label="Bağla" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-card2"><X size={18} /></button>
        </div>
        <p className="mb-4 text-xs text-mut">Əsas proqramın (Bazar ertəsi, Çərşənbə, Cümə) dəyişmir. Seçdiyin hərəkətlər "Məşq → Əlavə məşq" bölməsində toplanır.</p>
        <div className="mb-4 grid grid-cols-2 gap-3">
          <label className="text-sm text-mut">Set sayı
            <select value={sets} onChange={e => setSets(+e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx">{[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} set</option>)}</select></label>
          <label className="text-sm text-mut">Təkrar
            <input value={reps} maxLength={14} onChange={e => setReps(e.target.value)} placeholder="məs. 8–12" className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx" /></label>
        </div>
        <button onClick={add} disabled={invalid} className="flex w-full items-center justify-center gap-2 rounded-2xl btn-grad py-3.5 font-bold transition disabled:opacity-40"><Plus size={18} /> Əlavə et</button>
      </motion.div>
    </motion.div>
  );
}

export default function Library({ onOpenEx }: { onOpenEx: (id: string) => void }) {
  const { state, dispatch } = useStore(), removeItem = useRemoveItem();
  const [eq, setEq] = useState(""), [onlyFav, setOnlyFav] = useState(false), [onlyVideo, setOnlyVideo] = useState(false);
  const [q, setQ] = useState(""), [g, setG] = useState("Hamısı");
  const PAGE = g === "Hamısı" ? 8 : 20; // fewer cards per section in the overview keeps the page light
  const [shown, setShown] = useState<Record<string, number>>({});
  useEffect(() => setShown({}), [q, g, eq, onlyFav, onlyVideo]);
  const [adding, setAdding] = useState<Exercise | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2800); return () => clearTimeout(t); }, [toast]);

  const counts = useMemo(() => Object.fromEntries(MUSCLES.map(m => [m, LIBRARY.filter(e => e.group === m).length])), []);
  const eqCounts = useMemo(() => {
    const n: Record<string, number> = {};
    for (const e of LIBRARY) if (g === "Hamısı" || e.group === g) { const k = equipmentOf(e.equipment); n[k] = (n[k] ?? 0) + 1; }
    return n;
  }, [g]);
  const found = finder(q);
  const match = (e: Exercise) => (!eq || equipmentOf(e.equipment) === eq) && (!onlyFav || state.favs.includes(e.id)) && (!onlyVideo || !!youtubeOf(e.id)) && found(e);
  const groups = MUSCLES.filter(m => g === "Hamısı" || g === m).map(m => ({ m, list: LIBRARY.filter(e => e.group === m && match(e)).sort((a, b) => Number(!!youtubeOf(b.id)) - Number(!!youtubeOf(a.id))) })).filter(x => x.list.length);
  const mine = (id: string) => EXTRA_DAY.items.find(i => i.exId === id);

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-black">Əlavə hərəkətlər</h1><p className="text-mut">{LIBRARY.length} animasiyalı hərəkət əzələ bölmələrinə ayrılıb. Əsas proqramın dəyişmir; seçdiklərin ayrıca "Əlavə məşq"da toplanır.</p></header>
      <label className="relative block"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-mut" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Hərəkət, əzələ, avadanlıq axtar…" aria-label="Əlavə hərəkətlərdə axtar" className="w-full rounded-xl border border-line bg-card py-3 pl-10 pr-3 text-sm" /></label>
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Əzələ bölməsi">
        {["Hamısı", ...MUSCLES.filter(m => counts[m])].map(m => <button key={m} onClick={() => { setG(m); setEq(""); }} aria-pressed={g === m} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${g === m ? "btn-grad" : "border border-line bg-card text-mut hover:text-tx"}`}>{m}{m !== "Hamısı" && <span className="ml-1.5 opacity-70">{counts[m]}</span>}</button>)}
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Avadanlığa görə filtr">
        {EQUIPMENT.filter(x => eqCounts[x]).map(x => <button key={x} onClick={() => setEq(v => (v === x ? "" : x))} aria-pressed={eq === x} className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${eq === x ? "border-acc bg-acc/20 text-acc2" : "border-line bg-card text-mut hover:text-tx"}`}>{x}<span className="ml-1.5 opacity-70">{eqCounts[x]}</span></button>)}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setOnlyFav(v => !v)} aria-pressed={onlyFav} className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${onlyFav ? "border-amber-400/60 bg-amber-400/15 text-amber-400" : "border-line bg-card text-mut hover:text-tx"}`}><Star size={15} fill={onlyFav ? "currentColor" : "none"} /> Sevimlilər ({state.favs.length})</button>
        <button onClick={() => setOnlyVideo(v => !v)} aria-pressed={onlyVideo} className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${onlyVideo ? "border-acc bg-acc/20 text-acc2" : "border-line bg-card text-mut hover:text-tx"}`}><PlayCircle size={15} /> Peşəkar videolu</button>
        <span className="text-xs text-mut" role="status">{groups.reduce((n, x) => n + x.list.length, 0)} nəticə</span>
      </div>

      {groups.length === 0 && <p className="rounded-2xl border border-dashed border-line p-10 text-center text-mut">Axtarışa uyğun hərəkət tapılmadı.</p>}
      {groups.map(({ m, list: full }) => { const n = shown[m] ?? PAGE, list = full.slice(0, n); return (
        <section key={m} aria-labelledby={`g-${m}`}>
          <h2 id={`g-${m}`} className="mb-3 flex items-center gap-3 text-xl font-extrabold"><span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-acc to-acc2" />{m}<span className="rounded-full bg-card2 px-2.5 py-0.5 text-xs font-semibold text-mut">{full.length}</span></h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map(e => {
              const it = mine(e.id);
              return (
                <article key={e.id} className="overflow-hidden rounded-2xl border border-line bg-card transition hover:border-acc/50">
                  <button onClick={() => onOpenEx(e.id)} className="relative block w-full text-left" aria-label={`${e.name} haqqında ətraflı`}><ExerciseImage ex={e} className="w-full" /><VideoBadge exId={e.id} /></button>
                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div><h3 className="font-bold leading-tight">{e.name}</h3><div className="mt-1 text-xs text-mut">{e.target} · {e.equipment}</div></div>
                      <button onClick={() => dispatch({ t: "toggleFav", exId: e.id })} aria-pressed={state.favs.includes(e.id)} aria-label={`${e.name} sevimlilərə`} className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-card2 ${state.favs.includes(e.id) ? "text-amber-400" : "text-mut hover:text-tx"}`}><Star size={16} fill={state.favs.includes(e.id) ? "currentColor" : "none"} /></button>
                    </div>
                    {it ? (
                      <div className="flex items-center justify-between rounded-xl bg-acc/15 px-3 py-2 text-sm font-semibold text-acc2">
                        <span className="flex items-center gap-1.5"><Check size={15} /> Əlavə məşqdə · {it.sets} × {it.reps}</span>
                        <button onClick={() => removeItem(EXTRA_ID, it.uid!, e.name)} aria-label={`${e.name} hərəkətini əlavə məşqdən çıxar`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-black/30"><X size={14} /></button>
                      </div>
                    ) : (
                      <button onClick={() => setAdding(e)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-acc/50 bg-acc/10 py-2.5 text-sm font-bold text-acc2 transition hover:bg-acc/25"><Plus size={16} /> Əlavə məşqə əlavə et</button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {full.length > n && (
            <div className="mt-5 flex justify-center">
              <button onClick={() => setShown(s => ({ ...s, [m]: n + PAGE }))} className="rounded-2xl border border-acc/50 bg-acc/10 px-6 py-3 text-sm font-bold text-acc2 transition hover:bg-acc/25">
                Daha çox göstər (+{Math.min(PAGE, full.length - n)}) · {full.length - n} qalıb</button>
            </div>
          )}
        </section>
      ); })}

      <AnimatePresence>{adding && <AddSheet key={adding.id} ex={adding} onClose={() => setAdding(null)} onAdded={setToast} />}</AnimatePresence>
      <AnimatePresence>{toast && (
        <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-24 left-1/2 z-[95] w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl btn-grad px-5 py-3 text-center text-sm font-bold lg:bottom-8">{toast}</motion.div>)}</AnimatePresence>
    </div>
  );
}
