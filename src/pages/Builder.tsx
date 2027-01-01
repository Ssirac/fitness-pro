import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PlanWizard from "../components/PlanWizard";
import ReadyCard from "../components/ReadyCard";
import Sheet from "../components/Sheet";
import { Sparkles, ArrowDown, ArrowUp, Check, Play, Plus, Search, Trash2, X } from "lucide-react";
import { SHOWN, EX_MAP, MUSCLES } from "../data/exercises";
import { customActive, customId, WEEKDAYS } from "../data/program";
import { defaultReps } from "../lib/kind";
import { useStore } from "../store";
import { useRemoveItem, useUndo } from "../undo";
import type { Exercise, MyProgram, PlanItem } from "../types";
import ExerciseImage from "../components/ExerciseImage";
import { finder } from "../lib/search";

const uid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const SHORT = ["B.e.", "Ç.a.", "Çər", "C.a.", "Cümə", "Şən", "Baz"];

/** Search sheet: tapping a movement adds it to the day, tapping again removes it. */
function Picker({ dayId, title, onClose, onOpenEx }: { dayId: string; title: string; onClose: () => void; onOpenEx: (id: string) => void }) {
  const { state, dispatch } = useStore(), removeItem = useRemoveItem();
  const [q, setQ] = useState(""), [g, setG] = useState("Hamısı"), [n, setN] = useState(30);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  useEffect(() => setN(30), [q, g]);
  const items = state.custom[dayId] ?? [];
  const list = useMemo(() => {
    const found = finder(q);
    return SHOWN.filter(e => (g === "Hamısı" || e.group === g) && found(e));
  }, [q, g]);
  const toggle = (e: Exercise) => {
    const have = items.find(i => i.exId === e.id);
    if (have) removeItem(dayId, have.uid!, e.name);
    else dispatch({ t: "addItem", dayId, item: { uid: uid(), exId: e.id, sets: 3, reps: defaultReps(e.group), section: e.group === "Qarın" ? "abs" : "main" } });
  };
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-label="Hərəkət seç" onClick={e => e.stopPropagation()} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-line bg-card sm:max-w-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 p-5 pb-3">
          <div><div className="text-xs font-bold uppercase tracking-wider text-acc2">Hərəkət seç</div><h2 className="text-xl font-extrabold">{title}</h2><div className="text-xs text-mut">{items.length} hərəkət seçilib</div></div>
          <button onClick={onClose} className="rounded-xl btn-grad px-4 py-2 text-sm font-bold">Bitdi</button>
        </div>
        <div className="space-y-3 px-5 pb-3">
          <label className="relative block"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-mut" />
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Hərəkət, əzələ, avadanlıq axtar…" aria-label="Hərəkət axtar" className="w-full rounded-xl border border-line bg-card2 py-2.5 pl-10 pr-3 text-sm" /></label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Əzələ bölməsi">
            {["Hamısı", ...MUSCLES.filter(m => SHOWN.some(e => e.group === m))].map(m => <button key={m} onClick={() => setG(m)} aria-pressed={g === m} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${g === m ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{m}</button>)}
          </div>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto px-5 pb-5">
          {list.length === 0 && <li className="py-10 text-center text-mut">Hərəkət tapılmadı.</li>}
          {list.slice(0, n).map(e => {
            const on = items.some(i => i.exId === e.id);
            return (
              <li key={e.id} className="flex items-center gap-3 py-2.5">
                <button onClick={() => onOpenEx(e.id)} aria-label={`${e.name} haqqında ətraflı`} className="w-20 shrink-0 overflow-hidden rounded-lg"><ExerciseImage ex={e} className="w-full" /></button>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{e.name}</div><div className="truncate text-xs text-mut">{e.group} · {e.target} · {e.equipment}</div></div>
                <button onClick={() => toggle(e)} aria-pressed={on} aria-label={`${e.name} ${on ? "çıxar" : "əlavə et"}`}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${on ? "btn-grad" : "border border-acc/50 bg-acc/10 text-acc2 hover:bg-acc/25"}`}>{on ? <Check size={18} /> : <Plus size={18} />}</button>
              </li>
            );
          })}
          {list.length > n && <li className="pt-4 text-center"><button onClick={() => setN(v => v + 30)} className="rounded-xl border border-acc/50 bg-acc/10 px-5 py-2.5 text-sm font-bold text-acc2">Daha çox göstər · {list.length - n} qalıb</button></li>}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function DayEditor({ wd, onPick, onRemove }: { wd: number; onPick: () => void; onRemove: () => void }) {
  const { state, dispatch } = useStore(), removeItem = useRemoveItem();
  const id = customId(wd), items = state.custom[id] ?? [];
  const title = state.program?.days[String(wd)] ?? "";
  const patch = (u: string, p: Partial<PlanItem>) => dispatch({ t: "setItems", dayId: id, items: items.map(i => (i.uid === u ? { ...i, ...p } : i)) });
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-card p-4" aria-label={WEEKDAYS[wd]}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-lg bg-acc/15 px-3 py-1.5 text-sm font-bold text-acc2">{WEEKDAYS[wd]}</div>
        <input value={title} maxLength={40} onChange={e => state.program && dispatch({ t: "setProgram", program: { ...state.program, days: { ...state.program.days, [wd]: e.target.value } } })}
          placeholder="Gün adı (məs. Sinə + Triceps)" aria-label={`${WEEKDAYS[wd]} üçün ad`} className="min-w-0 flex-1 rounded-xl border border-line bg-card2 px-3 py-2 text-sm text-tx" />
        <button onClick={onRemove} aria-label={`${WEEKDAYS[wd]} gününü sil`} className="grid h-9 w-9 place-items-center rounded-lg bg-card2 text-mut hover:text-red-400"><Trash2 size={16} /></button>
      </div>
      {items.length === 0 && <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-mut">Bu gün hələ boşdur. Hərəkət əlavə etməsən proqramda görünməyəcək.</p>}
      <ul className="space-y-2">
        {items.map((it, i) => {
          const ex = EX_MAP[it.exId]; if (!ex) return null;
          return (
            <li key={it.uid} className="flex flex-wrap items-center gap-2 rounded-xl bg-card2 p-2.5">
              <div className="min-w-0 flex-1 basis-40"><div className="truncate text-sm font-bold">{ex.name}</div><div className="text-xs text-mut">{ex.group} · {ex.target}</div></div>
              <select value={it.sets} onChange={e => patch(it.uid!, { sets: +e.target.value })} aria-label={`${ex.name} set sayı`} className="rounded-lg border border-line bg-card px-2 py-1.5 text-xs text-tx">{[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} set</option>)}</select>
              <input value={it.reps} maxLength={14} onChange={e => patch(it.uid!, { reps: e.target.value })} aria-label={`${ex.name} təkrar`} className="w-20 rounded-lg border border-line bg-card px-2 py-1.5 text-xs text-tx" />
              <div className="flex gap-1">
                <button onClick={() => dispatch({ t: "moveItem", dayId: id, uid: it.uid!, dir: -1 })} disabled={i === 0} aria-label="Yuxarı" className="grid h-8 w-8 place-items-center rounded-lg bg-card text-mut disabled:opacity-30"><ArrowUp size={15} /></button>
                <button onClick={() => dispatch({ t: "moveItem", dayId: id, uid: it.uid!, dir: 1 })} disabled={i === items.length - 1} aria-label="Aşağı" className="grid h-8 w-8 place-items-center rounded-lg bg-card text-mut disabled:opacity-30"><ArrowDown size={15} /></button>
                <button onClick={() => removeItem(id, it.uid!, ex.name)} aria-label={`${ex.name} hərəkətini sil`} className="grid h-8 w-8 place-items-center rounded-lg bg-card text-mut hover:text-red-400"><X size={15} /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <button onClick={onPick} className="flex w-full items-center justify-center gap-2 rounded-xl border border-acc/50 bg-acc/10 py-2.5 text-sm font-bold text-acc2 transition hover:bg-acc/25"><Plus size={16} /> Hərəkət əlavə et</button>
    </section>
  );
}

export default function Builder({ onOpenEx, onOpenDay, onPrograms }: { onOpenEx: (id: string) => void; onOpenDay: (id: string) => void; onPrograms: () => void }) {
  const { state, dispatch } = useStore(), undo = useUndo();
  const [wizard, setWizard] = useState(false), closeWizard = useCallback(() => setWizard(false), []);
  const [picking, setPicking] = useState<number | null>(null);
  const prog = state.program, days = Object.keys(prog?.days ?? {}).map(Number).sort((a, b) => a - b);
  const active = customActive();
  const setProgram = (program: MyProgram | null, text: string) => { dispatch({ t: "setProgram", program }); undo(text, () => dispatch({ t: "setProgram", program: prog })); };
  const toggle = (wd: number) => {
    if (prog?.days[wd] !== undefined) {
      const rest = { ...prog.days }; delete rest[wd];
      setProgram({ ...prog, days: rest }, `${WEEKDAYS[wd]} proqramdan çıxarıldı`);
    } else dispatch({ t: "setProgram", program: { name: prog?.name ?? "", days: { ...(prog?.days ?? {}), [wd]: "" } } });
  };
  const total = days.reduce((n, d) => n + (state.custom[customId(d)] ?? []).length, 0);

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-black">Proqram yarat</h1><p className="text-mut">Məşq günlərini seç, hər günə istədiyin hərəkətləri əlavə et. Proqramın hazır olan kimi Panel və Məşq bölmələrində işləyir.</p><button onClick={onPrograms} className="mt-3 rounded-xl border border-acc/50 bg-acc/10 px-4 py-2.5 text-sm font-bold text-acc2">Proqramlarım və paylaşım</button></header>

      <ReadyCard onOpenDay={onOpenDay} />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-acc/50 bg-acc/10 p-5">
        <div className="min-w-0 flex-1 basis-60"><h2 className="flex items-center gap-2 text-lg font-extrabold"><Sparkles size={20} className="text-acc2" /> Mənim üçün hazırla</h2>
          <p className="mt-1 text-sm text-mut">Məqsəd, səviyyə, həftədə gün sayı, ev və ya zal, avadanlıq: seç, həftəlik proqram avtomatik qurulsun.</p></div>
        <button onClick={() => setWizard(true)} className="w-full rounded-2xl btn-grad px-6 py-3.5 font-bold sm:w-auto">Avtomatik qur</button>
      </section>

      <h2 className="text-lg font-bold">və ya özün qur</h2>
      <section className="space-y-4 rounded-2xl border border-line bg-card p-5">
        <label className="block text-sm text-mut">Proqramın adı
          <input value={prog?.name ?? ""} maxLength={40} onChange={e => dispatch({ t: "setProgram", program: { name: e.target.value, days: prog?.days ?? {} } })} placeholder="məs. Mənim 4 günlük proqramım" className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx" /></label>
        <div>
          <div className="mb-2 text-sm text-mut">Məşq günləri {days.length > 0 && <span className="text-tx">· həftədə {days.length} gün</span>}</div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="group" aria-label="Məşq günləri">
            {WEEKDAYS.map((n, i) => { const on = prog?.days[i] !== undefined; return (
              <button key={n} onClick={() => toggle(i)} aria-pressed={on} aria-label={n} className={`rounded-xl py-3 text-xs font-bold transition sm:text-sm ${on ? "btn-grad" : "border border-line bg-card2 text-mut hover:text-tx"}`}>{SHORT[i]}</button>); })}
          </div>
        </div>
        {active ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-acc/15 px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-acc2"><Check size={16} /> Proqramın aktivdir ({total} hərəkət)</span>
            <div className="flex gap-2">
              <button onClick={() => onOpenDay(customId(days.find(d => (state.custom[customId(d)] ?? []).length) ?? 0))} className="flex items-center gap-1.5 rounded-lg btn-grad px-3 py-1.5 text-xs font-bold"><Play size={14} /> Məşqə başla</button>
              <button onClick={() => setProgram(null, "Standart proqrama keçdin")} className="rounded-lg border border-line bg-card2 px-3 py-1.5 text-xs font-semibold hover:border-acc">Standart proqrama qayıt</button>
            </div>
          </div>
        ) : <p className="text-xs text-mut">{days.length ? "Ən azı bir günə hərəkət əlavə et — proqram dərhal aktiv olacaq." : "Başlamaq üçün yuxarıdan günləri seç."} Hələlik standart proqram (Bazar ertəsi, Çərşənbə, Cümə) işləyir.</p>}
      </section>

      {days.map(wd => <DayEditor key={wd} wd={wd} onPick={() => setPicking(wd)} onRemove={() => toggle(wd)} />)}

      <AnimatePresence>{wizard && <Sheet title="Fərdi proqram" hint="4 qısa addım" onClose={closeWizard}><PlanWizard onDone={closeWizard} /></Sheet>}</AnimatePresence>
      <AnimatePresence>{picking !== null && <Picker key={picking} dayId={customId(picking)} title={WEEKDAYS[picking]} onClose={() => setPicking(null)} onOpenEx={onOpenEx} />}</AnimatePresence>
    </div>
  );
}
