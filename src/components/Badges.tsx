import { useStore } from "../store";
import { badges, earned } from "../lib/motivation";
import { BADGE_ICON, badgeLeft } from "./WeekGoal";

export default function Badges() {
  const { state } = useStore();
  const all = badges(state), got = all.filter(earned).length;
  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="Medallar">
      <h2 className="mb-4 font-bold">Medallar <span className="text-sm font-semibold text-mut">· {got}/{all.length}</span></h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {all.map(b => { const Icon = BADGE_ICON[b.icon], on = earned(b); return (
          <li key={b.id} className={`rounded-2xl border p-3 ${on ? "border-amber-400/50 bg-amber-400/10" : "border-line bg-card2"}`}>
            <span className={`grid h-11 w-11 place-items-center rounded-full ${on ? "bg-amber-400 text-black" : "bg-card text-mut"}`}><Icon size={20} /></span>
            <div className="mt-2 text-sm font-bold">{b.name}</div><div className="text-xs text-mut">{b.hint}</div>
            {on ? <div className="mt-1.5 text-xs font-bold text-amber-400">Qazanıldı</div> : <><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card"><div className="h-full rounded-full bg-acc" style={{ width: `${(b.have / b.need) * 100}%` }} /></div><div className="mt-1 text-[11px] text-mut">{badgeLeft(b)}</div></>}
          </li>); })}
      </ul>
    </section>
  );
}
