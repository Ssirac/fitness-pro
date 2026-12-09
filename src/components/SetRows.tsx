import { Check } from "lucide-react";
import type { SetEntry } from "../types";

interface Props { rows: SetEntry[]; weight?: number | null; name: string; onSet: (i: number, change: Partial<SetEntry>) => void; }
const num = (v: string): number | null => { const n = parseFloat(v.replace(",", ".")); return isNaN(n) || n < 0 ? null : n; };
const field = "w-full min-w-0 rounded-lg border border-line bg-card2 px-2 py-1.5 text-sm font-semibold text-tx";

export default function SetRows({ rows, weight, name, onSet }: Props) {
  return (
    <ol className="space-y-1.5">
      {rows.map((row, i) => {
        // empty fields inherit the previous set, so a straight set needs one tap
        const prevW = row.w ?? [...rows.slice(0, i)].reverse().find(r => r.w !== null)?.w ?? weight ?? null;
        const prevR = row.r ?? [...rows.slice(0, i)].reverse().find(r => r.r !== null)?.r ?? null;
        return (
          <li key={i} className="grid grid-cols-[1.5rem_1fr_1fr_auto] items-center gap-2 text-[11px] text-mut">
            <span className="font-bold">{i + 1}</span>
            <input type="number" inputMode="decimal" min={0} step={0.5} value={row.w ?? ""} placeholder={prevW !== null ? `${prevW} kq` : "kq"} onChange={e => onSet(i, { w: num(e.target.value) })} aria-label={`${name} set ${i + 1} çəkisi`} className={field} />
            <input type="number" inputMode="numeric" min={0} value={row.r ?? ""} placeholder={prevR !== null ? String(prevR) : "təkrar"} onChange={e => onSet(i, { r: num(e.target.value) })} aria-label={`${name} set ${i + 1} təkrarı`} className={field} />
            <button onClick={() => onSet(i, row.done ? { done: false } : { done: true, w: prevW, r: prevR })} role="checkbox" aria-checked={row.done} aria-label={`${name} set ${i + 1} tamamlandı`}
              className={`grid h-9 w-9 place-items-center rounded-lg border ${row.done ? "btn-grad border-transparent" : "border-line bg-card2 text-mut"}`}><Check size={16} /></button>
          </li>
        );
      })}
    </ol>
  );
}
