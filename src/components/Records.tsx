import { Trophy } from "lucide-react";
import { useStore } from "../store";
import { entries, type Perf } from "../lib/records";
import { assisted } from "../lib/load";
import { EX_MAP } from "../data/exercises";
import { fmtDate } from "../lib/date";

/** Heaviest weight ever completed per exercise, most recently set first. */
export default function Records() {
  const { state } = useStore();
  const ids = new Set(Object.values(state.logs).flatMap(w => Object.keys(w).map(k => k.split(":")[2])));
  const rows = [...ids].flatMap(id => {
    const best = entries(state, id).reduce<Perf | null>((m, p) => (!m || p.weight > m.weight ? p : m), null);
    return best && EX_MAP[id] && !assisted(id) ? [{ id, best }] : [];
  }).sort((a, b) => b.best.at - a.best.at);
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h2 className="mb-3 flex items-center gap-2 font-bold"><Trophy size={18} className="text-amber-400" /> Rekordlarım</h2>
      {rows.length === 0 ? <p className="text-sm text-mut">Çəki yazıb hərəkəti tamamlayanda rekordların burada toplanacaq.</p> : (
        <ul className="max-h-80 divide-y divide-line overflow-y-auto pr-1 text-sm">
          {rows.map(({ id, best }) => (
            <li key={id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0"><div className="truncate font-semibold">{EX_MAP[id].name}</div><div className="text-xs text-mut">{fmtDate(new Date(best.at))}</div></div>
              <b className="shrink-0">{best.weight} kq{best.reps ? ` × ${best.reps}` : ""}</b>
            </li>))}
        </ul>
      )}
    </section>
  );
}
