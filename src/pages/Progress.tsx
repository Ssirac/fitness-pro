import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BASE, EXTRA_DAY } from "../data/program";
import { ALL_EXERCISES as EXERCISES, EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { fmtDate, fmtMonth } from "../lib/date";
import Badges from "../components/Badges";
import Coach from "../components/Coach";
import MonthReport from "../components/MonthReport";
import BodyCard from "../components/BodyCard";
import SessionSheet from "../components/SessionSheet";
import PhotoCard from "../components/PhotoCard";
import Records from "../components/Records";
import Calculator from "../components/Calculator";
import { setsByMuscle } from "../lib/session";
import { weekBest } from "../lib/records";
import { dayStats, history, iso, planForWeekdayIdx, recentWeeks, weekKey, weekStats, weekVolume, type HistoryEntry } from "../lib/progress";

const tip = { contentStyle: { background: "var(--card2)", border: "1px solid var(--line)", borderRadius: 12 } };

export default function Progress({ onOpenEx }: { onOpenEx: (id: string) => void }) {
  const { state } = useStore();
  const weeks = recentWeeks(8);
  const [past, setPast] = useState<HistoryEntry | null>(null), closePast = useCallback(() => setPast(null), []);
  const [exId, setExId] = useState("bench");
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });

  const completion = weeks.map(w => ({ w: w.slice(5), pct: weekStats(state, w).pct }));
  const volume = weeks.map(w => ({ w: w.slice(5), kg: weekVolume(state, w) }));
  const weightSeries = weeks.map(w => ({ w: w.slice(5), kg: weekBest(state, exId, w) || null }));
  const hist = useMemo(() => history(state), [state]);

  const muscle = setsByMuscle(state, weekKey()), top = Math.max(1, ...muscle.map(x => x.sets));
  // only exercises that are in the program or have a logged weight
  const logged = new Set(Object.values(state.logs).flatMap(wkLogs => Object.entries(wkLogs).filter(([, l]) => l.weight).map(([k]) => k.split(":")[2])));
  BASE.forEach(d => d.items.forEach(it => logged.add(it.exId)));

  // calendar
  const y = cursor.getFullYear(), m = cursor.getMonth();
  const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const todayIso = iso(new Date());

  return (
    <div className="space-y-8">
      <header><h1 className="text-3xl font-black">İrəliləyiş</h1><p className="text-mut">Qeydlərinə əsaslanan qrafiklər, təqvim və tarixçə.</p></header>

      <MonthReport />

      <Coach onOpenEx={onOpenEx} always />

      <Badges />

      <BodyCard />

      <PhotoCard />

      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-1 font-bold">Bu həftə əzələlər üzrə set</h2>
        <p className="mb-4 text-xs text-mut">Tamamlanmış setlər, əlavə məşq daxil.</p>
        {muscle.length === 0 ? <p className="text-sm text-mut">Bu həftə hələ hərəkət tamamlanmayıb.</p> : (
          <ul className="space-y-3">{muscle.map(x => (
            <li key={x.group}><div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{x.group}</span><span className="text-mut">{x.sets} set</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-card2"><div className="h-full rounded-full bg-gradient-to-r from-acc to-acc2" style={{ width: `${(x.sets / top) * 100}%` }} /></div></li>))}</ul>)}
      </section>

      <Records />

      <Calculator />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 font-bold">Həftəlik tamamlanma (%)</h2>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={completion} margin={{ left: -20 }}>
            <CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" stroke="var(--mut)" fontSize={11} tickLine={false} /><YAxis domain={[0, 100]} stroke="var(--mut)" fontSize={11} tickLine={false} />
            <Tooltip {...tip} cursor={{ fill: "rgba(214,58,47,.12)" }} formatter={(v) => [`${v}%`, "Tamamlandı"]} labelFormatter={l => `${l} həftəsi`} />
            <Bar dataKey="pct" fill="#E5483B" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 font-bold">Həftəlik həcm (kq)</h2>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={volume} margin={{ left: -10 }}>
            <CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" stroke="var(--mut)" fontSize={11} tickLine={false} /><YAxis stroke="var(--mut)" fontSize={11} tickLine={false} />
            <Tooltip {...tip} formatter={(v) => [`${Number(v).toLocaleString()} kq`, "Həcm"]} labelFormatter={l => `${l} həftəsi`} />
            <Line type="monotone" dataKey="kg" stroke="#D63A2F" strokeWidth={3} dot={{ r: 4, fill: "#E5483B" }} /></LineChart></ResponsiveContainer></div>
          <p className="mt-2 text-xs text-mut">Həm çəki, həm təkrar yazılmış tamamlanmış hərəkətlər sayılır.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">Çəki artımı</h2>
          <select value={exId} onChange={e => setExId(e.target.value)} aria-label="Hərəkət" className="rounded-xl border border-line bg-card2 px-3 py-2 text-sm">
            {EXERCISES.filter(e => logged.has(e.id)).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={weightSeries} margin={{ left: -10 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" stroke="var(--mut)" fontSize={11} tickLine={false} /><YAxis stroke="var(--mut)" fontSize={11} tickLine={false} />
          <Tooltip {...tip} formatter={(v) => [`${v} kq`, EX_MAP[exId].name]} labelFormatter={l => `${l} həftəsi`} />
          <Line type="monotone" dataKey="kg" connectNulls stroke="#E5483B" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div>
        {weightSeries.every(p => p.kg === null) && <p className="mt-2 text-xs text-mut">Bu hərəkət üçün hələ çəki yazılmayıb.</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">{fmtMonth(cursor)}</h2>
            <div className="flex gap-1">
              <button aria-label="Əvvəlki ay" onClick={() => setCursor(new Date(y, m - 1, 1))} className="grid h-9 w-9 place-items-center rounded-lg bg-card2"><ChevronLeft size={18} /></button>
              <button aria-label="Növbəti ay" onClick={() => setCursor(new Date(y, m + 1, 1))} className="grid h-9 w-9 place-items-center rounded-lg bg-card2"><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {["B", "Ç", "Ç", "C", "C", "Ş", "B"].map((d, i) => <div key={i} className="py-1 font-semibold text-mut">{d}</div>)}
            {cells.map((d, i) => {
              if (d === null) return <div key={i} />;
              const date = new Date(y, m, d), wd = (date.getDay() + 6) % 7, plan = planForWeekdayIdx(wd);
              const st = plan ? dayStats(state, weekKey(date), plan) : null;
              const done = hist.filter(h => iso(h.date) === iso(date));
              const full = done.some(h => h.day !== EXTRA_DAY && h.stats.pct === 100), part = done.length > 0 && !full, extra = done.some(h => h.day === EXTRA_DAY);
              const Cell = done.length ? "button" : "div";
              return (
                <Cell key={i} {...(done.length ? { onClick: () => setPast(done.find(h => h.day !== EXTRA_DAY) ?? done[0]), "aria-label": `${fmtDate(date)}: məşqi aç` } : {})} title={(plan ? `${plan.focus}${st ? ` — ${st.done}/${st.total}` : ""}` : "İstirahət günü") + (extra ? " · əlavə məşq edilib" : "")}
                  className={`grid aspect-square place-items-center rounded-lg border text-sm ${full ? "btn-grad border-transparent font-bold" : part ? "border-acc bg-acc/20" : plan ? "border-acc/40 text-tx" : "border-transparent text-mut"} ${iso(date) === todayIso ? "ring-2 ring-acc2" : ""}`}>{d}</Cell>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-mut">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded btn-grad" />Tamamlandı</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border border-acc bg-acc/20" />Yarımçıq</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border border-acc/40" />Planlaşdırılıb</span>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-bold">Məşq tarixçəsi</h2>
          <p className="mb-2 text-xs text-mut">Məşqə toxun: bütün setlər açılır, səhvi düzəldə bilərsən.</p>
          {hist.length === 0 ? <p className="text-sm text-mut">Bitirdiyin məşqlər burada görünəcək.</p> : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto pr-1">
              {hist.map(h => (
                <li key={iso(h.date) + h.day.id}><button onClick={() => setPast(h)} className="group flex w-full items-center justify-between gap-3 py-3 text-left text-sm">
                  <div className="min-w-0 group-hover:text-acc2"><div className="font-semibold">{h.day.label} · {h.day.focus}</div><div className="text-xs text-mut">{fmtDate(h.date, true)}</div></div>
                  <span className="flex shrink-0 items-center gap-1"><span className={`rounded-full px-3 py-1 text-xs font-bold ${h.stats.pct === 100 ? "btn-grad" : "bg-card2 text-mut"}`}>{h.day === EXTRA_DAY ? `${h.stats.done} hərəkət` : `${h.stats.pct}%`}</span><ChevronRight size={16} className="text-mut" /></span>
                </button></li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <AnimatePresence>{past && <SessionSheet entry={past} onClose={closePast} onOpenEx={onOpenEx} />}</AnimatePresence>
    </div>
  );
}
