import { useState } from "react";
import Tick from "./Tick";
import type { Effort, Exercise, SetEntry } from "../types";
import { suggest } from "../lib/sets";
import { holdSeconds } from "../lib/hold";
import HoldTimer from "./HoldTimer";
import WeightStep from "./WeightStep";

interface Props { ex: Exercise; rows: SetEntry[]; last?: SetEntry[]; weight?: number | null; reps?: number | null; unit: string; target: string; past?: boolean; /* correcting an earlier workout */ onSet: (i: number, change: Partial<SetEntry>) => void; }
const num = (v: string): number | null => { const n = parseFloat(v.replace(",", ".")); return isNaN(n) || n < 0 ? null : n; };
const field = "h-11 w-full min-w-0 rounded-xl border border-line bg-card2 px-2 text-center text-base font-bold text-tx placeholder:font-semibold placeholder:text-mut/70";
const cols = "grid grid-cols-[2.75rem_1fr_1fr_2.75rem] items-center gap-2";
const EFFORT: Record<Effort, { name: string; dot: string; on: string }> = {
  1: { name: "Asan", dot: "bg-emerald-500 text-white", on: "border-emerald-500 bg-emerald-500/20" },
  2: { name: "Normal", dot: "bg-amber-400 text-black", on: "border-amber-400 bg-amber-400/20" },
  3: { name: "Çətin", dot: "bg-red-500 text-white", on: "border-red-500 bg-red-500/20" }
};

/** The workout table: set, weight, reps, done. Empty fields show what one tap on "done" would record. */
export default function SetRows({ ex, rows, last, weight, reps, unit, target, past, onSet }: Props) {
  const name = ex.name, hold = unit === "Saniyə";
  const [picked, setPicked] = useState<number | null>(null); // the set whose effort is being changed
  const next = rows.findIndex(r => !r.done);
  const plan = next < 0 ? null : suggest(rows, next, last, weight, reps), seconds = holdSeconds(plan?.r ?? null, target);
  const latest = rows.reduce((m, r, i) => (r.done ? i : m), -1);
  const ask = picked !== null && rows[picked]?.done ? picked : !past && !hold && latest >= 0 && !rows[latest].e ? latest : null;
  return (
    <div>
      <div className={`${cols} mb-1.5 text-center text-[11px] font-semibold text-mut`}><span>Set</span><span>Çəki (kq)</span><span>{unit}</span><span className="sr-only">Tamamlandı</span></div>
      <ol className="space-y-1.5">
        {rows.map((row, i) => {
          const s = suggest(rows, i, last, weight, reps), e = row.done && row.e ? EFFORT[row.e] : null;
          const dot = `mx-auto grid h-7 w-7 place-items-center rounded-full text-xs font-black ${e ? e.dot : i === next ? "bg-acc text-white" : row.done ? "text-acc2" : "bg-card2 text-mut"}`;
          return (
            <li key={i} className={`${cols} rounded-xl transition-colors ${row.done ? "bg-acc/15" : ""}`}>
              {row.done && !hold ? <button onClick={() => setPicked(p => (p === i ? null : i))} aria-expanded={ask === i} aria-label={`${name} set ${i + 1}: ${e ? `${e.name.toLowerCase()} idi, dəyiş` : "nə qədər çətin idi, qeyd et"}`} className="grid h-11 content-center"><span className={dot}>{i + 1}</span>{e && <span className="text-center text-[10px] font-bold leading-tight">{e.name}</span>}</button>
                : <span className={dot}>{i + 1}</span>}
              <input type="number" inputMode="decimal" min={0} step={0.5} value={row.w ?? ""} placeholder={s.w !== null ? String(s.w) : "—"} onChange={e => onSet(i, { w: num(e.target.value) })} aria-label={`${name} set ${i + 1} çəkisi`} className={field} />
              <input type="number" inputMode="numeric" min={0} value={row.r ?? ""} placeholder={s.r !== null ? String(s.r) : target} onChange={e => onSet(i, { r: num(e.target.value) })} aria-label={`${name} set ${i + 1}, ${unit.toLowerCase()}`} className={field} />
              <button onClick={() => onSet(i, row.done ? { done: false } : { done: true, ...s })} role="checkbox" aria-checked={row.done} aria-label={`${name} set ${i + 1} tamamlandı`}
                className={`grid h-11 w-11 place-items-center rounded-xl border transition active:scale-90 ${row.done ? "btn-grad border-transparent" : i === next ? "border-acc bg-acc/10 text-acc2" : "border-line bg-card2 text-mut"}`}><Tick on={row.done} /></button>
            </li>
          );
        })}
      </ol>
      {ask !== null && (
        <div role="group" aria-label={`${name} set ${ask + 1} necə idi?`} className="mt-2 rounded-xl bg-card2/60 p-2">
          <p className="mb-1.5 px-1 text-xs font-semibold">Set {ask + 1} necə idi? <span className="font-normal text-mut">Növbəti məşqin çəkisi buna görə seçilir.</span></p>
          <div className="grid grid-cols-3 gap-2">{([1, 2, 3] as const).map(n => (
            <button key={n} aria-pressed={rows[ask].e === n} onClick={() => { onSet(ask, { e: rows[ask].e === n ? undefined : n }); setPicked(null); }} className={`h-11 rounded-xl border text-sm font-bold transition active:scale-95 ${rows[ask].e === n ? EFFORT[n].on : "border-line bg-card2 hover:border-acc"}`}>{EFFORT[n].name}</button>))}</div>
        </div>
      )}
      {!hold && next >= 0 && !past && <WeightStep key={ex.id} ex={ex} set={next + 1} weight={plan?.w ?? null} onWeight={w => onSet(next, { w })} />}
      {hold && plan && !past && <HoldTimer name={name} set={next + 1} seconds={seconds} onDone={() => onSet(next, { done: true, ...plan, r: seconds })} />}
    </div>
  );
}
