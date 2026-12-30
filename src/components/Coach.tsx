import { useMemo } from "react";
import { Target, TrendingDown } from "lucide-react";
import { useStore } from "../store";
import { EX_MAP } from "../data/exercises";
import { goalOf, plateaus } from "../lib/motivation";
import { GoalBar } from "./GoalEditor";

/** Weight goals and lifts that have stopped moving. Hidden on the dashboard when there is nothing to say. */
export default function Coach({ onOpenEx, always }: { onOpenEx: (id: string) => void; always?: boolean }) {
  const { state } = useStore();
  const stuck = useMemo(() => plateaus(state).filter(p => EX_MAP[p.exId]), [state]);
  const goals = Object.keys(state.goals).filter(id => EX_MAP[id]).map(id => goalOf(state, id)!);
  if (!always && !stuck.length && !goals.length) return null;
  return (
    <section className="rounded-3xl border border-line bg-card p-5" aria-label="Hədəflər və məsləhətlər">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Target size={20} className="text-acc2" /> Çəki hədəflərin</h2>
      {goals.length ? <ul className="grid gap-4 sm:grid-cols-2">{goals.map(g => (
        <li key={g.exId}><button onClick={() => onOpenEx(g.exId)} className="flex w-full items-baseline justify-between gap-2 text-left text-sm"><b className="min-w-0 truncate hover:text-acc2">{EX_MAP[g.exId].name}</b><span className="shrink-0 text-mut">{g.target} kq</span></button><GoalBar g={g} /></li>))}</ul>
        : <p className="text-sm text-mut">Hədəf qoymaq üçün istənilən hərəkəti aç və "Çəki hədəfin" sahəsinə rəqəm yaz.</p>}
      {stuck.length > 0 && <ul className="mt-4 space-y-2">{stuck.map(p => (
        <li key={p.exId} className="flex gap-3 rounded-2xl bg-amber-400/10 p-3.5 text-sm"><TrendingDown size={18} className="mt-0.5 shrink-0 text-amber-400" />
          <div><b>{EX_MAP[p.exId].name}: son 3 məşq həftəsində artım yoxdur</b>
            <p className="mt-0.5 text-mut">Bir həftə {p.lighter} kq ilə yüngül işlə, sonra {p.weight} kq-dan yuxarı cəhd et. Kömək etməsə, 3–4 həftəlik oxşar hərəkətlə əvəz et; yuxu və yeməyə də bax.</p></div></li>))}</ul>}
    </section>
  );
}
