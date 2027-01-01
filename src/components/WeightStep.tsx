import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Exercise } from "../types";
import { useStore } from "../store";
import { plates } from "../lib/calc";
import { assisted, barOf, BARS, isBar, kg, loadOf, moved, saveBar, startOf, stepOf, STEPS } from "../lib/load";

const btn = "flex h-12 items-center justify-center gap-1 rounded-xl border border-line bg-card2 text-sm font-bold transition active:scale-95 hover:border-acc disabled:opacity-40";
const link = "-my-1 rounded-lg px-2 py-2 font-semibold underline decoration-dotted underline-offset-4 hover:text-tx";
const num = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

/** Changes the weight of the next set without the keyboard; for a barbell it also shows what to put on each side. */
export default function WeightStep({ ex, set, weight, onWeight }: { ex: Exercise; set: number; weight: number | null; onWeight: (w: number) => void }) {
  const { state, dispatch } = useStore(), gym = state.prefs.gym;
  const load = loadOf(ex), barbell = isBar(ex), machine = load === "stack" || load === "assist";
  const [bar, setBar] = useState(() => barOf(ex));
  if (load === "body" && weight === null) return null;
  const w = weight ?? 0, side = barbell && w >= bar ? plates(w, bar, gym?.plates) : null;
  const down = moved(ex, w, -1, gym), up = weight === null ? startOf(ex, gym) : moved(ex, w, 1, gym);
  const nextBar = () => { const b = BARS[(BARS.indexOf(bar) + 1) % BARS.length]; saveBar(ex.id, b); setBar(b); };
  const step = stepOf(ex, w, 1, gym);
  const nextStep = () => dispatch({ t: "prefs", p: { gym: { ...gym, steps: { ...gym?.steps, [ex.id]: STEPS.find(s => s > step) ?? STEPS[0] } } } });
  return (
    <div className="mt-2 rounded-xl bg-card2/60 p-2" role="group" aria-label={`${ex.name} set ${set} çəkisi`}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <button disabled={w <= 0} onClick={() => onWeight(down)} aria-label={`Çəkini ${num(w - down)} kq azalt`} className={btn}><Minus size={16} />{w > 0 && num(w - down)}</button>
        <div className="min-w-20 text-center leading-tight" aria-live="polite"><b className="block text-lg tabular-nums">{weight === null ? "—" : kg(w)}</b><span className="text-[11px] text-mut">Set {set}{assisted(ex.id) ? ", kömək" : ""}</span></div>
        <button disabled={weight !== null && up === w} onClick={() => onWeight(up)} aria-label={weight === null ? `${num(up)} kq-dan başla` : up === w ? "Zalda daha ağırı yoxdur" : `Çəkini ${num(up - w)} kq artır`} className={btn}><Plus size={16} />{up !== w && num(up - w)}</button>
      </div>
      {barbell && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-mut">
          <span>{side ? (side.side.length ? <>Hər tərəfə: <b className="text-tx">{side.side.map(num).join(" + ")}</b></> : "Boş ştanqa") : weight === null ? "Çəki seç, disklər burada yazılacaq" : "Ştanqadan yüngüldür"}{side && side.rest > 0 && <span className="text-amber-400"> · {num(side.rest)} kq yığılmır</span>}</span>
          <button onClick={nextBar} aria-label={`Ştanqa ${bar} kq, dəyişmək üçün toxun`} className={link}>Ştanqa {bar} kq</button>
        </div>
      )}
      {machine && <div className="mt-1 text-center text-xs text-mut"><button onClick={nextStep} aria-label={`${ex.name}: addım ${num(step)} kq, dəyişmək üçün toxun`} className={link}>Addım {num(step)} kq</button></div>}
    </div>
  );
}
