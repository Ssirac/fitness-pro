import { Target } from "lucide-react";
import { useStore } from "../store";
import { goalOf } from "../lib/motivation";

/** Weight goal for one exercise with the distance still to go. */
export default function GoalEditor({ exId, name }: { exId: string; name: string }) {
  const { state, dispatch } = useStore();
  const g = goalOf(state, exId);
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 font-bold text-acc2"><Target size={18} /> Çəki hədəfin</h3>
      <label className="flex items-center gap-2 text-sm text-mut">Hədəf
        <input type="number" inputMode="decimal" min={0} step={2.5} value={state.goals[exId] ?? ""} placeholder="məs. 100" aria-label={`${name} üçün çəki hədəfi`}
          onChange={e => { const n = parseFloat(e.target.value.replace(",", ".")); dispatch({ t: "setGoal", exId, v: isNaN(n) || n <= 0 ? null : n }); }}
          className="w-28 rounded-xl border border-line bg-card2 px-3 py-2 text-center text-base font-bold text-tx" /> kq</label>
      {g && <GoalBar g={g} />}
    </section>
  );
}

export function GoalBar({ g }: { g: NonNullable<ReturnType<typeof goalOf>> }) {
  return (
    <div className="mt-2">
      <div className="h-2.5 overflow-hidden rounded-full bg-card2" role="progressbar" aria-valuenow={g.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Hədəfə irəliləyiş"><div className="h-full rounded-full bg-gradient-to-r from-acc to-acc2" style={{ width: `${g.pct}%` }} /></div>
      <p className="mt-1 text-xs text-mut">{!g.best ? "Bu hərəkəti çəki ilə tamamlayanda irəliləyiş görünəcək." : g.left ? <>Ən yaxşı nəticə <b className="text-tx">{g.best} kq</b>, hədəfə <b className="text-tx">{g.left} kq</b> qalıb.</> : <b className="text-emerald-400">Hədəfə çatdın: {g.best} kq! Yenisini qoya bilərsən.</b>}</p>
    </div>
  );
}
