import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, Moon, Play } from "lucide-react";
import { PROGRAM, WEEKDAYS, WEEKDAYS_SHORT } from "../data/program";
import { EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { currentDay, dateOf, dayIn, dayStats, getLog, ik, todayIdx, weekKey } from "../lib/progress";
import { dayMuscles } from "../lib/muscleDays";
import Bar from "./Bar";
import ExerciseImage from "./ExerciseImage";

/** Seven days of this week. The highlight slides to the picked day and its workout opens underneath. */
export default function WeekCalendar({ onOpenDay, onOpenEx, action, children }: { onOpenDay: (id: string) => void; onOpenEx: (id: string) => void; action?: ReactNode; children?: ReactNode }) {
  const { state } = useStore();
  const [sel, setSel] = useState(todayIdx);
  const wk = weekKey(), today = todayIdx();
  const plan = PROGRAM.find(d => d.weekday === sel), day = plan && dayIn(state, wk, plan), st = plan && dayStats(state, wk, plan);
  const next = PROGRAM.find(d => d.weekday > sel) ?? PROGRAM[0] ?? currentDay().day;

  return (
    <section aria-label="Həftəlik cədvəl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Həftəlik cədvəl <span className="ml-1 whitespace-nowrap text-sm font-semibold text-mut">{PROGRAM.length} gün</span></h2>
        {action}
      </div>
      {children}
      <div className="rounded-3xl border border-line bg-card p-2 sm:p-3">
        <div className="grid grid-cols-7 gap-1 sm:gap-2" role="tablist" aria-label="Həftənin günləri">
          {WEEKDAYS.map((n, i) => {
            const p = PROGRAM.find(d => d.weekday === i), s = p && dayStats(state, wk, p), full = !!s && s.total > 0 && s.done === s.total, on = i === sel;
            return (
              <button key={n} role="tab" aria-selected={on} onClick={() => setSel(i)} aria-label={`${n}: ${p ? p.focus : "istirahət"}${i === today ? ", bu gün" : ""}`}
                className={`relative flex flex-col items-center gap-1 rounded-2xl px-0.5 py-2.5 transition-colors sm:py-3 ${on ? "text-white" : p ? "text-tx hover:bg-card2" : "text-mut hover:bg-card2"}`}>
                {on && <motion.span layoutId="week-pick" aria-hidden="true" className="absolute inset-0 rounded-2xl btn-grad" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative text-[11px] font-bold sm:text-xs">{WEEKDAYS_SHORT[i]}</span>
                <span className={`relative grid h-8 w-8 place-items-center rounded-full text-sm font-black tabular-nums ${i === today && !on ? "ring-2 ring-acc2" : ""}`}>{dateOf(wk, i).getDate()}</span>
                <span className="relative grid h-4 place-items-center" aria-hidden="true">{full ? <Check size={14} strokeWidth={3.5} /> : p ? <span className={`h-2 w-2 rounded-full ${on ? "bg-white" : "bg-acc2 glow"}`} /> : null}</span>
              </button>
            );
          })}
        </div>
          <motion.div key={plan?.id ?? `rest${sel}`} role="tabpanel" aria-label={WEEKDAYS[sel]} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }} className="px-2 pb-2 pt-5 sm:px-3">
            {day && st ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0"><p className="text-sm text-mut">{WEEKDAYS[sel]}{sel === today && ", bu gün"}</p><h3 className="text-2xl font-extrabold">{day.focus}</h3>
                    <p className="mt-1 text-sm text-mut">{dayMuscles(day).map(m => m.group).join(", ")}</p></div>
                  <button onClick={() => onOpenDay(day.id)} className="flex w-full items-center justify-center gap-2 rounded-2xl btn-grad px-5 py-3 font-bold sm:w-auto"><Play size={17} fill="currentColor" /> {st.done === 0 ? "Məşqə başla" : st.done === st.total ? "Məşqə bax" : "Davam et"}</button>
                </div>
                <div className="mt-4 flex items-center gap-3"><Bar pct={st.pct} label={`${WEEKDAYS[sel]} tamamlanması`} className="h-2.5 flex-1" /><span className="text-sm font-bold tabular-nums">{st.done}/{st.total} · {st.pct}%</span></div>
                <ul className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
                  {day.items.map((it, i) => { const done = getLog(state, wk, day.id, it.exId, ik(it, i)).done; return (
                    <li key={it.uid ?? i} className="w-36 shrink-0 sm:w-40"><button onClick={() => onOpenEx(it.exId)} aria-label={`${EX_MAP[it.exId].name} haqqında ətraflı`} className="group block w-full text-left">
                      <span className={`relative block overflow-hidden rounded-xl border transition-colors ${done ? "border-acc" : "border-line group-hover:border-acc/60"}`}><ExerciseImage ex={EX_MAP[it.exId]} className="w-full" />{done && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full btn-grad"><Check size={14} strokeWidth={3} /></span>}</span>
                      <span className="mt-1.5 block truncate text-xs font-bold">{EX_MAP[it.exId].name}</span><span className="block text-xs text-mut">{it.sets} × {it.reps}</span></button></li>); })}
                </ul>
              </>
            ) : (
              <div className="flex items-center gap-4 pb-2">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-card2 text-mut"><Moon size={22} /></span>
                <div><p className="text-sm text-mut">{WEEKDAYS[sel]}{sel === today && ", bu gün"}</p><h3 className="text-xl font-extrabold">İstirahət günü</h3><p className="text-sm text-mut">Növbəti məşq: {next.name}, {next.focus}</p></div>
              </div>
            )}
          </motion.div>
      </div>
    </section>
  );
}
