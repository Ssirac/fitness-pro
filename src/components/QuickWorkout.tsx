import { useState } from "react";
import { Check, Dices, Plus, Play } from "lucide-react";
import { SHOWN } from "../data/exercises";
import { EXTRA_DAY, EXTRA_ID } from "../data/program";
import { defaultReps } from "../lib/kind";
import { FULL_BODY, QUICK_CHOICES, quickPick } from "../lib/quick";
import { useStore } from "../store";
import type { Exercise } from "../types";
import ExerciseImage from "./ExerciseImage";

const uid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** "Surprise workout": five animated movements at random, added to the extra session in one tap. */
export default function QuickWorkout({ onOpenDay, onOpenEx }: { onOpenDay: (id: string) => void; onOpenEx?: (id: string) => void }) {
  const { dispatch } = useStore();
  const [choice, setChoice] = useState<(typeof QUICK_CHOICES)[number]>(FULL_BODY);
  const [list, setList] = useState<Exercise[]>([]);
  const inExtra = (id: string) => EXTRA_DAY.items.some(i => i.exId === id);
  const roll = (c = choice) => setList(quickPick(SHOWN, c));
  const missing = list.filter(e => !inExtra(e.id));
  const addAll = () => missing.forEach(e => dispatch({ t: "addItem", dayId: EXTRA_ID, item: { uid: uid(), exId: e.id, sets: 3, reps: defaultReps(e.group), section: e.group === "Qarın" ? "abs" : "main" } }));

  return (
    <section className="rounded-3xl border border-line bg-card p-5" aria-label="Sürpriz məşq">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="flex items-center gap-2 text-lg font-bold"><Dices size={20} className="text-acc2" /> Sürpriz məşq</h2><p className="text-xs text-mut">Əzələni seç, 5 hərəkət təsadüfi gəlsin. Əsas proqramın dəyişmir.</p></div>
        <button onClick={() => roll()} className="flex items-center gap-2 rounded-2xl btn-grad px-5 py-3 text-sm font-bold"><Dices size={16} /> {list.length ? "Yenidən qarışdır" : "Məşq qur"}</button>
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto" role="group" aria-label="Sürpriz məşqin əzələsi">
        {QUICK_CHOICES.map(c => <button key={c} onClick={() => { setChoice(c); if (list.length) roll(c); }} aria-pressed={choice === c} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${choice === c ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{c}</button>)}
      </div>
      {list.length > 0 && (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {list.map(e => (
              <li key={e.id} className="overflow-hidden rounded-2xl border border-line bg-card2">
                <button onClick={() => onOpenEx?.(e.id)} className="block w-full text-left" aria-label={`${e.name} haqqında ətraflı`}>
                  <ExerciseImage ex={e} className="w-full" />
                  <span className="block p-2.5"><span className="block text-sm font-bold leading-tight">{e.name}</span><span className="mt-0.5 block text-xs text-mut">{e.group} · 3 × {defaultReps(e.group)}</span></span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={addAll} disabled={missing.length === 0} className="flex items-center gap-2 rounded-xl border border-acc/50 bg-acc/10 px-4 py-2.5 text-sm font-bold text-acc2 hover:bg-acc/25 disabled:opacity-60">
              {missing.length ? <><Plus size={16} /> Əlavə məşqə əlavə et</> : <><Check size={16} /> Əlavə məşqdədir</>}</button>
            {missing.length === 0 && <button onClick={() => onOpenDay(EXTRA_ID)} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold"><Play size={16} fill="currentColor" /> Məşqə başla</button>}
          </div>
        </>
      )}
    </section>
  );
}
