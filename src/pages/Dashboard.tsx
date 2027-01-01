import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { downloadBackup } from "../lib/backup";
import { needsBackup } from "../lib/streak";
import ScheduleEditor from "../components/ScheduleEditor";
import { Bell, CalendarCheck, ChevronRight, Clock, Flame, Play, Trophy, Weight, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { customActive, EXTRA_DAY } from "../data/program";
import { READY } from "../data/ready";
import { EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { fmtDate } from "../lib/date";
import { currentDay, dayIn, dayStats, getLog, history, ik, muscleFrequency, recentWeeks, weekKey, weekStats, weekVolume, type HistoryEntry } from "../lib/progress";
import { dayStreak, weekTop } from "../lib/motivation";
import { fmtKg, fmtMinutes } from "../lib/report";
import { weekMinutes } from "../lib/session";
import Coach from "../components/Coach";
import WeekGoal from "../components/WeekGoal";
import WeekCalendar from "../components/WeekCalendar";
import MuscleDays from "../components/MuscleDays";
import Reminders from "../components/Reminders";
import SessionSheet from "../components/SessionSheet";
import Sheet from "../components/Sheet";
import ExerciseImage from "../components/ExerciseImage";
import ProgressRing from "../components/ProgressRing";
import StatCard from "../components/StatCard";
import QuickWorkout from "../components/QuickWorkout";
import MuscleMap from "../components/MuscleMap";

export default function Dashboard({ onOpenDay, onOpenEx, onReady }: { onReady: () => void; onOpenDay: (id: string) => void; onOpenEx: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState(false), [remind, setRemind] = useState(false), closeRemind = useCallback(() => setRemind(false), []);
  const [past, setPast] = useState<HistoryEntry | null>(null), closePast = useCallback(() => setPast(null), []);
  const wk = weekKey(), { day: plan, isToday } = currentDay(), day = dayIn(state, wk, plan), ds = dayStats(state, wk, plan);
  const { minutes, streak, top } = useMemo(() => ({ minutes: weekMinutes(state, wk), streak: dayStreak(state), top: weekTop(state, wk) }), [state, wk]);
  const freq = muscleFrequency(), maxSets = Math.max(...freq.map(f => f.sets));
  const weeks = recentWeeks(6).map(w => ({ w: w.slice(5), pct: weekStats(state, w).pct }));
  const hist = history(state).slice(0, 4);
  const name = state.prefs.name.trim();
  const focus = day.items.find((it, i) => !getLog(state, wk, day.id, it.exId, ik(it, i)).done) ?? day.items[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-mut">{name ? `Xoş gəldin, ${name}` : "Xoş gəldin"}</p>
        <h1 className="grad-text text-4xl font-black tracking-tight sm:text-5xl">FITNESS PRO</h1>
        <p className="mt-1 text-mut">Həftəlik məşq proqramın</p>
      </header>

      {needsBackup(state) && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
          <span>Məlumatın yalnız bu cihazdadır. İtməməsi üçün ehtiyat faylı yüklə.</span>
          <button onClick={() => { downloadBackup(state); dispatch({ t: "prefs", p: { lastBackup: Date.now() } }); }} className="rounded-xl btn-grad px-4 py-2 font-bold">Faylı yüklə</button>
        </section>
      )}

      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl border border-line bg-card">
        <div className="grid lg:grid-cols-[1.35fr_1fr]">
          <figure className="relative flex flex-col justify-center bg-stage">
            <ExerciseImage key={focus.exId} ex={EX_MAP[focus.exId]} className="w-full" eager />
            <figcaption className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-bold text-white">{ds.done === ds.total ? "" : "Növbədə: "}{EX_MAP[focus.exId].name} · {focus.sets} × {focus.reps}</figcaption>
          </figure>
          <div className="flex flex-col p-5 sm:p-7">
            <span className="w-fit rounded-full bg-acc/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-acc2">{isToday ? "Bu gün" : "Növbəti məşq"} · {day.name} · {day.label}</span>
            <h2 className="mt-3 text-3xl font-extrabold">{day.focus}</h2>
            <p className="mt-1 text-sm text-mut">{day.items.length} hərəkət · {day.items.reduce((s, i) => s + i.sets, 0)} set</p>
            <div className="order-last mt-5 flex items-center gap-5 lg:order-none">
              <ProgressRing value={ds.pct} size={96} stroke={8} label="hazır" />
              <div className="text-sm text-mut"><b className="text-xl text-tx">{ds.done}/{ds.total}</b><br />hərəkət tamamlandı</div>
            </div>
            <button onClick={() => onOpenDay(day.id)} className="mt-5 flex w-full items-center justify-center gap-3 lg:mt-6 rounded-2xl btn-grad px-6 py-5 text-xl font-black transition hover:scale-[1.01]">
              <Play size={24} fill="currentColor" /> {ds.done === 0 ? "Məşqə başla" : ds.done === ds.total ? "Məşqə bax" : "Məşqə davam et"}
            </button>
          </div>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-line p-3" aria-label="Bu məşqin hərəkətləri">
          {day.items.map(it => <ExerciseImage key={it.exId} ex={EX_MAP[it.exId]} className="w-32 shrink-0 rounded-xl sm:w-40" />)}
        </div>
      </motion.section>

      <WeekCalendar onOpenDay={onOpenDay} onOpenEx={onOpenEx}
        action={<div className="flex shrink-0 gap-2"><button onClick={() => setRemind(true)} aria-label="Məşq günlərini təqvimə əlavə et" title="Xatırlatma" className="grid h-9 w-9 place-items-center rounded-xl border border-acc/50 bg-acc/10 text-acc2 hover:bg-acc/25"><Bell size={16} /></button><button onClick={() => setEditing(v => !v)} aria-expanded={editing} className="shrink-0 rounded-xl border border-acc/50 bg-acc/10 px-3 py-2 text-xs font-bold text-acc2 hover:bg-acc/25">{editing ? "Bağla" : "Günləri dəyiş"}</button></div>}>
        {editing && <div className="mb-4 rounded-2xl border border-line bg-card p-4"><ScheduleEditor /></div>}
        {!customActive() && <button onClick={onReady} className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-acc/50 bg-acc/10 px-4 py-3 text-left text-sm transition-colors hover:bg-acc/20"><Zap size={18} className="shrink-0 text-acc2" /><span className="min-w-0 flex-1"><b>{READY.name}</b> proqramı hazırdır</span><span className="shrink-0 font-bold text-acc2">Bax</span></button>}
      </WeekCalendar>

      <AnimatePresence>{remind && <Sheet title="Məşq xatırlatması" hint="Telefonun təqvimi xatırladır, sayt bağlı olsa da" onClose={closeRemind}><Reminders /></Sheet>}</AnimatePresence>

      <MuscleDays onOpenDay={onOpenDay} />

      <WeekGoal />

      <Coach onOpenEx={onOpenEx} />

      <QuickWorkout onOpenDay={onOpenDay} onOpenEx={onOpenEx} />

      <MuscleMap onOpenEx={onOpenEx} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Clock} label="Ümumi məşq müddəti" value={minutes ? fmtMinutes(minutes) : "—"} hint="bu həftə" />
        <StatCard icon={Weight} label="Qaldırılan ümumi çəki" value={fmtKg(weekVolume(state, wk))} hint="bu həftə" />
        <StatCard icon={Trophy} label={top && EX_MAP[top.exId] ? `Ən yaxşı nəticə: ${EX_MAP[top.exId].name}` : "Ən yaxşı nəticə"} value={top ? `${top.weight} kq × ${top.reps}` : "—"} hint="bu həftə" />
        <StatCard icon={Flame} label="Ardıcıl məşq günləri" value={streak} hint="planlı istirahət pozmur" />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-1 text-lg font-bold">Əzələ qrupu tezliyi</h2>
          <p className="mb-4 text-xs text-mut">Həftədə məşq günü · həftəlik set</p>
          <ul className="space-y-3">
            {freq.map(f => (
              <li key={f.group}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{f.group}</span><span className="text-mut">{f.days}×/həftə · {f.sets} set</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-card2"><motion.div initial={{ width: 0 }} animate={{ width: `${(f.sets / maxSets) * 100}%` }} transition={{ duration: .7 }} className="h-full rounded-full bg-gradient-to-r from-acc to-acc2" /></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 text-lg font-bold">Həftəlik tamamlanma</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeks} margin={{ left: -20, right: 8, top: 5 }}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E5483B" stopOpacity={.6} /><stop offset="1" stopColor="#D63A2F" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="w" stroke="var(--mut)" fontSize={11} tickLine={false} /><YAxis domain={[0, 100]} stroke="var(--mut)" fontSize={11} tickLine={false} unit="%" />
                <Tooltip contentStyle={{ background: "var(--card2)", border: "1px solid var(--line)", borderRadius: 12 }} formatter={(v) => [`${v}%`, "Tamamlandı"]} labelFormatter={l => `${l} həftəsi`} />
                <Area type="monotone" dataKey="pct" stroke="#E5483B" strokeWidth={3} fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><CalendarCheck size={20} className="text-acc2" /> Son məşqlər</h2>
        {hist.length === 0 ? 
          <div>
            <p className="text-sm text-mut">Tamamladığın məşqlər burada belə görünəcək:</p>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-card2 p-4 text-sm opacity-80">
              <div><span className="mb-1 inline-block rounded-full border border-line px-2 py-0.5 text-[10px] font-bold tracking-wider text-mut">NÜMUNƏ</span><div className="font-semibold">{plan.name} · {plan.focus}</div><div className="text-xs text-mut">52 dəq · 18 set · 4 200 kq</div></div>
              <span className="rounded-full btn-grad px-3 py-1 text-xs font-bold">{plan.items.length}/{plan.items.length}</span>
            </div>
            <button onClick={() => onOpenDay(plan.id)} className="mt-3 flex items-center gap-2 rounded-xl border border-acc/50 bg-acc/10 px-4 py-2.5 text-sm font-bold text-acc2 hover:bg-acc/25"><Play size={15} fill="currentColor" /> İlk məşqini başlat</button>
          </div>
         : (
          <ul className="divide-y divide-line">
            {hist.map(h => (
              <li key={h.date.getTime() + h.day.id}><button onClick={() => setPast(h)} className="group flex w-full items-center justify-between gap-3 py-3 text-left text-sm">
                <div className="min-w-0 group-hover:text-acc2"><div className="font-semibold">{h.day.name} · {h.day.focus}</div><div className="text-xs text-mut">{fmtDate(h.date)}</div></div>
                <span className="flex shrink-0 items-center gap-1"><span className={`rounded-full px-3 py-1 text-xs font-bold ${h.stats.pct === 100 ? "btn-grad" : "bg-card2 text-mut"}`}>{h.day === EXTRA_DAY ? `${h.stats.done} hərəkət` : `${h.stats.done}/${h.stats.total}`}</span><ChevronRight size={16} className="text-mut" /></span>
              </button></li>
            ))}
          </ul>
        )}
      </section>
      <AnimatePresence>{past && <SessionSheet entry={past} onClose={closePast} onOpenEx={onOpenEx} />}</AnimatePresence>
    </div>
  );
}
