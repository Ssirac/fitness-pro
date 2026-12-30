import { Check, Dumbbell, Flame, Medal, Trophy, Weight } from "lucide-react";
import { useStore } from "../store";
import { PROGRAM } from "../data/program";
import { badges, dayStreak, earned, weekSessions, weekTarget, type Badge } from "../lib/motivation";
import { weekKey } from "../lib/progress";
import { weekStreak } from "../lib/streak";

export const BADGE_ICON = { dumbbell: Dumbbell, flame: Flame, weight: Weight, trophy: Trophy, check: Check };
export const badgeLeft = (b: Badge) => (b.icon === "weight" ? `${Math.round(b.have).toLocaleString("ru-RU")} / ${b.need.toLocaleString("ru-RU")} kq` : `${b.have} / ${b.need}`);

/** "Bu həftə 2/3 məşq tamamlandı", the streak and the closest medal. */
export default function WeekGoal() {
  const { state, dispatch } = useStore();
  const n = weekSessions(state, weekKey()), goal = weekTarget(state), hit = goal > 0 && n >= goal;
  const weeks = weekStreak(state), days = dayStreak(state), all = badges(state);
  const next = all.filter(b => !earned(b)).sort((a, b) => b.have / b.need - a.have / a.need)[0], Icon = next && BADGE_ICON[next.icon];
  return (
    <section aria-label="Həftəlik hədəf" className={`rounded-3xl border p-5 ${hit ? "border-acc bg-acc/10" : "border-line bg-card"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Bu həftə {n}/{goal} məşq tamamlandı</h2>
        <label className="flex items-center gap-2 text-xs text-mut">Həftəlik hədəf
          <select value={goal} onChange={e => dispatch({ t: "prefs", p: { weekGoal: +e.target.value === PROGRAM.length ? undefined : +e.target.value } })} className="rounded-lg border border-line bg-card2 px-2 py-1.5 text-xs font-bold text-tx">{[1, 2, 3, 4, 5, 6, 7].map(x => <option key={x} value={x}>{x} məşq</option>)}</select></label>
      </div>
      <div className="mt-3 flex gap-2" aria-hidden="true">{Array.from({ length: Math.max(goal, n) }, (_, i) => <span key={i} className={`grid h-10 flex-1 place-items-center rounded-xl ${i < n ? "btn-grad" : "border border-dashed border-line bg-card2"}`}>{i < n && <Check size={18} />}</span>)}</div>
      <p className="mt-2 text-sm text-mut">{hit ? "Həftəlik hədəf yerinə yetirildi. Əla iş!" : n ? `Hədəfə ${goal - n} məşq qalıb.` : "Həftənin ilk məşqi səni gözləyir."}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl bg-card2 p-3"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${days > 1 ? "bg-amber-400/20 text-amber-400" : "bg-card text-mut"}`}><Flame size={20} /></span>
          <div className="text-sm"><b>{days ? `${days} məşq günü ardıcıl` : "Seriyaya başla"}</b><div className="text-xs text-mut">{days ? `${weeks} həftə fasiləsiz. Planlı istirahət seriyanı pozmur.` : "Növbəti məşqdən sonra günlər burada sayılacaq."}</div></div></div>
        {next && Icon ? <div className="flex items-center gap-3 rounded-2xl bg-card2 p-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-card text-acc2"><Icon size={20} /></span>
          <div className="min-w-0 flex-1 text-sm"><b>Növbəti medal: {next.name}</b><div className="text-xs text-mut">{next.hint} · {badgeLeft(next)}</div></div></div>
          : <div className="flex items-center gap-3 rounded-2xl bg-card2 p-3 text-sm font-bold"><Medal size={20} className="text-amber-400" /> Bütün medalları topladın!</div>}
      </div>
    </section>
  );
}
