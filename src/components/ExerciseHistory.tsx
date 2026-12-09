import { History } from "lucide-react";
import { useStore } from "../store";
import { entries } from "../lib/records";
import { oneRM } from "../lib/calc";
import { fmtDate } from "../lib/date";

/** The last results for one exercise, plus the personal note. Hidden until there is something to show. */
export default function ExerciseHistory({ exId }: { exId: string }) {
  const { state } = useStore();
  const list = entries(state, exId), note = state.notes[exId];
  if (!list.length && !note) return null;
  const best = list.reduce((m, p) => (p.reps ? Math.max(m, oneRM(p.weight, p.reps)) : m), 0);
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 font-bold text-acc2"><History size={18} /> Sənin nəticələrin</h3>
      {note && <p className="mb-2 whitespace-pre-wrap rounded-xl bg-card2 px-3 py-2 text-sm">{note}</p>}
      {best > 0 && <p className="mb-2 text-sm text-mut">Təxmini 1 təkrar maksimumu: <b className="text-tx">{Math.round(best)} kq</b></p>}
      <ul className="divide-y divide-line text-sm">
        {list.slice(0, 6).map((p, i) => <li key={i} className="flex justify-between py-1.5"><span className="text-mut">{fmtDate(new Date(p.at))}</span><b>{p.weight} kq{p.reps ? ` × ${p.reps}` : ""}</b></li>)}
      </ul>
    </section>
  );
}
