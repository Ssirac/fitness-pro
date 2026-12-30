import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Play, Zap } from "lucide-react";
import { READY, readyActive, readyPlan } from "../data/ready";
import { WEEKDAYS } from "../data/program";
import { EX_MAP } from "../data/exercises";
import { keptWeek } from "../lib/weekly";
import { newId } from "../lib/share";
import { currentDay } from "../lib/progress";
import { useStore } from "../store";

/** The ready-made three-day week. One tap makes it the active program; an older self-built week is saved first. */
export default function ReadyCard({ onOpenDay }: { onOpenDay: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const [saved, setSaved] = useState("");
  const on = readyActive(state);
  const activate = () => {
    const keep = keptWeek(state, newId("g"));
    dispatch({ t: "applyPlan", ...readyPlan(), prefs: { weekGoal: undefined }, keep });
    setSaved(keep ? `Əvvəlki proqramın "${keep.name}" adı ilə Proqramlarım bölməsində saxlandı.` : "");
  };
  return (
    <section aria-label={READY.name} className={`rounded-3xl border p-5 ${on ? "border-acc bg-acc/10" : "border-line bg-card"}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="flex items-center gap-2 text-lg font-extrabold"><Zap size={20} className="shrink-0 text-acc2" /> {READY.name}</h2>
          <p className="mt-1 text-sm text-mut">Bazar ertəsi, çərşənbə və cümə. Hər hərəkət 2 set.</p>
        </div>
        {on ? (
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <span className="flex items-center gap-2 text-sm font-bold text-acc2"><Check size={18} /> Aktivdir</span>
            <button onClick={() => onOpenDay(currentDay().day.id)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl btn-grad px-6 py-3.5 font-bold sm:flex-none"><Play size={17} fill="currentColor" /> Məşqə başla</button>
          </div>
        ) : <button onClick={activate} className="w-full rounded-2xl btn-grad px-6 py-3.5 font-bold sm:w-auto">Aktiv et</button>}
      </div>
      {saved && on && <p role="status" className="mt-3 text-sm text-mut">{saved}</p>}
      <div className="mt-4 grid items-start gap-3 md:grid-cols-3">
        {READY.days.map((d, n) => (
          <motion.details key={d.weekday} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * .07 }} className="rounded-2xl border border-line bg-card2 p-4 transition-colors hover:border-acc/50">
            <summary className="cursor-pointer list-none">
              <span className="block text-xs font-bold uppercase tracking-wider text-acc2">{WEEKDAYS[d.weekday]}</span>
              <span className="mt-0.5 block font-extrabold">{d.name}</span>
              <span className="mt-0.5 block text-xs text-mut">{d.muscles}</span>
              <span className="mt-2 block text-xs font-semibold text-mut underline underline-offset-2">{d.items.length} hərəkətə bax</span>
            </summary>
            <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">{d.items.map(i => <li key={i.uid} className="flex justify-between gap-2"><span className="min-w-0">{EX_MAP[i.exId].name}</span><span className="shrink-0 text-mut">{i.sets} × {i.reps}</span></li>)}</ul>
          </motion.details>
        ))}
      </div>
    </section>
  );
}
