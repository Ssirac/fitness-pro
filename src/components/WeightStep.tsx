import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Exercise } from "../types";
import { plates } from "../lib/calc";
import { assisted, barOf, BARS, kg, loadOf, moved, saveBar, START, stepOf } from "../lib/load";

const btn = "flex h-12 items-center justify-center gap-1 rounded-xl border border-line bg-card2 text-sm font-bold transition active:scale-95 hover:border-acc disabled:opacity-40";
const num = (n: number) => String(n).replace(".", ",");

/** Changes the weight of the next set without the keyboard; for a barbell it also shows what to put on each side. */
export default function WeightStep({ ex, set, weight, onWeight }: { ex: Exercise; set: number; weight: number | null; onWeight: (w: number) => void }) {
  const load = loadOf(ex), barbell = load === "bar" || load === "ez";
  const [bar, setBar] = useState(() => barOf(ex));
  if (load === "body" && weight === null) return null;
  const first = barbell ? bar : START[load];
  const w = weight ?? 0, side = barbell && w >= bar ? plates(w, bar) : null;
  const nextBar = () => { const b = BARS[(BARS.indexOf(bar) + 1) % BARS.length]; setBar(b); saveBar(ex.id, b); };
  return (
    <div className="mt-2 rounded-xl bg-card2/60 p-2" role="group" aria-label={`${ex.name} set ${set} çəkisi`}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <button disabled={w <= 0} onClick={() => onWeight(moved(ex, w, -1))} aria-label={`Çəkini ${num(stepOf(ex, w, -1))} kq azalt`} className={btn}><Minus size={16} />{num(stepOf(ex, w, -1))}</button>
        <div className="min-w-20 text-center leading-tight" aria-live="polite"><b className="block text-lg tabular-nums">{weight === null ? "—" : kg(w)}</b><span className="text-[11px] text-mut">Set {set}{assisted(ex.id) ? ", kömək" : ""}</span></div>
        <button onClick={() => onWeight(weight === null ? first : moved(ex, w, 1))} aria-label={weight === null ? `${num(first)} kq-dan başla` : `Çəkini ${num(stepOf(ex, w))} kq artır`} className={btn}><Plus size={16} />{num(weight === null ? first : stepOf(ex, w))}</button>
      </div>
      {barbell && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-mut">
          <span>{side ? (side.side.length ? <>Hər tərəfə: <b className="text-tx">{side.side.map(num).join(" + ")}</b></> : "Boş ştanqa") : weight === null ? "Çəki seç, disklər burada yazılacaq" : "Ştanqadan yüngüldür"}{side && side.rest > 0 && <span className="text-amber-400"> · {num(side.rest)} kq yığılmır</span>}</span>
          <button onClick={nextBar} aria-label={`Ştanqa ${bar} kq, dəyişmək üçün toxun`} className="-my-1 rounded-lg px-2 py-2 font-semibold underline decoration-dotted underline-offset-4 hover:text-tx">Ştanqa {bar} kq</button>
        </div>
      )}
    </div>
  );
}
