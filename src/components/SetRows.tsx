import Tick from "./Tick";
import type { SetEntry } from "../types";
import { suggest } from "../lib/sets";
import { holdSeconds } from "../lib/hold";
import HoldTimer from "./HoldTimer";

interface Props { rows: SetEntry[]; last?: SetEntry[]; weight?: number | null; reps?: number | null; unit: string; target: string; name: string; onSet: (i: number, change: Partial<SetEntry>) => void; }
const num = (v: string): number | null => { const n = parseFloat(v.replace(",", ".")); return isNaN(n) || n < 0 ? null : n; };
const field = "h-11 w-full min-w-0 rounded-xl border border-line bg-card2 px-2 text-center text-base font-bold text-tx placeholder:font-semibold placeholder:text-mut/70";
const cols = "grid grid-cols-[2.25rem_1fr_1fr_2.75rem] items-center gap-2";

/** The workout table: set, weight, reps, done. Empty fields show what one tap on "done" would record. */
export default function SetRows({ rows, last, weight, reps, unit, target, name, onSet }: Props) {
  const next = rows.findIndex(r => !r.done);
  const plan = next < 0 ? null : suggest(rows, next, last, weight, reps), seconds = holdSeconds(plan?.r ?? null, target);
  return (
    <div>
      <div className={`${cols} mb-1.5 text-center text-[11px] font-semibold text-mut`}><span>Set</span><span>Çəki (kq)</span><span>{unit}</span><span className="sr-only">Tamamlandı</span></div>
      <ol className="space-y-1.5">
        {rows.map((row, i) => {
          const s = suggest(rows, i, last, weight, reps);
          return (
            <li key={i} className={`${cols} rounded-xl transition-colors ${row.done ? "bg-acc/15" : ""}`}>
              <span className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-xs font-black ${i === next ? "bg-acc text-white" : row.done ? "text-acc2" : "bg-card2 text-mut"}`}>{i + 1}</span>
              <input type="number" inputMode="decimal" min={0} step={0.5} value={row.w ?? ""} placeholder={s.w !== null ? String(s.w) : "—"} onChange={e => onSet(i, { w: num(e.target.value) })} aria-label={`${name} set ${i + 1} çəkisi`} className={field} />
              <input type="number" inputMode="numeric" min={0} value={row.r ?? ""} placeholder={s.r !== null ? String(s.r) : target} onChange={e => onSet(i, { r: num(e.target.value) })} aria-label={`${name} set ${i + 1}, ${unit.toLowerCase()}`} className={field} />
              <button onClick={() => onSet(i, row.done ? { done: false } : { done: true, ...s })} role="checkbox" aria-checked={row.done} aria-label={`${name} set ${i + 1} tamamlandı`}
                className={`grid h-11 w-11 place-items-center rounded-xl border transition active:scale-90 ${row.done ? "btn-grad border-transparent" : i === next ? "border-acc bg-acc/10 text-acc2" : "border-line bg-card2 text-mut"}`}><Tick on={row.done} /></button>
            </li>
          );
        })}
      </ol>
      {unit === "Saniyə" && plan && <HoldTimer name={name} set={next + 1} seconds={seconds} onDone={() => onSet(next, { done: true, ...plan, r: seconds })} />}
    </div>
  );
}
