import type { AppState, DayPlan, Log, PlanItem } from "../types";
import { EXTRA_DAY, EXTRA_ID, PROGRAM } from "../data/program";
import { EX_MAP } from "../data/exercises";

const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const mondayOf = (d: Date) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export const weekKey = (d = new Date()) => iso(mondayOf(d));
export const todayIdx = () => (new Date().getDay() + 6) % 7;
export const dateOf = (wk: string, weekday: number) => { const [y, m, d] = wk.split("-").map(Number); return new Date(y, m - 1, d + weekday); };
export const ik = (it: PlanItem, i: number) => it.uid ?? String(i);
export const slot = (dayId: string, exId: string, i: number | string) => `${dayId}:${i}:${exId}`;

export const getLog = (s: AppState, wk: string, dayId: string, exId: string, i: number | string): Log =>
  s.logs[wk]?.[slot(dayId, exId, i)] ?? { done: false, weight: null, reps: null };

export interface Stats { done: number; total: number; pct: number; }
const mk = (done: number, total: number): Stats => ({ done, total, pct: total ? Math.round((done / total) * 100) : 0 });

export function dayStats(s: AppState, wk: string, day: DayPlan): Stats {
  const done = day.items.filter((it, i) => getLog(s, wk, day.id, it.exId, ik(it, i)).done).length;
  return mk(done, day.items.length);
}
export function weekStats(s: AppState, wk: string): Stats {
  let d = 0, t = 0;
  PROGRAM.forEach(day => { const x = dayStats(s, wk, day); d += x.done; t += x.total; });
  return mk(d, t);
}
export const completedDays = (s: AppState, wk: string) => PROGRAM.filter(d => { const x = dayStats(s, wk, d); return x.total > 0 && x.done === x.total; }).length;

export function weekVolume(s: AppState, wk: string): number {
  let v = 0;
  PROGRAM.forEach(day => day.items.forEach((it, i) => {
    const l = getLog(s, wk, day.id, it.exId, ik(it, i));
    if (l.done && l.weight && l.reps) v += l.weight * l.reps * it.sets;
  }));
  extraDone(s, wk).forEach(l => { if (l.weight && l.reps) v += l.weight * l.reps * l.sets; });
  return Math.round(v);
}

/** Completed extra-workout entries of a week. Read from the logs so removed items stay in history. */
export function extraDone(s: AppState, wk: string): (Log & { exId: string; sets: number })[] {
  return Object.entries(s.logs[wk] ?? {}).filter(([k, l]) => l.done && k.startsWith(EXTRA_ID + ":")).map(([k, l]) => {
    const [, uid, exId] = k.split(":");
    return { ...l, exId, sets: l.sets ?? EXTRA_DAY.items.find(i => i.uid === uid)?.sets ?? 1 };
  });
}

/** Last N week keys ending with the current week. */
export function recentWeeks(n: number): string[] {
  const out: string[] = []; const m = mondayOf(new Date());
  for (let i = n - 1; i >= 0; i--) { const d = new Date(m); d.setDate(d.getDate() - 7 * i); out.push(iso(d)); }
  return out;
}

export interface HistoryEntry { wk: string; date: Date; day: DayPlan; stats: Stats; }
export function history(s: AppState): HistoryEntry[] {
  const out: HistoryEntry[] = [];
  Object.keys(s.logs).forEach(wk => PROGRAM.forEach(day => {
    const st = dayStats(s, wk, day);
    if (st.done > 0) out.push({ wk, date: dateOf(wk, day.weekday), day, stats: st });
  }));
  Object.keys(s.logs).forEach(wk => {
    const byDate = new Map<string, { date: Date; n: number }>();
    extraDone(s, wk).forEach(l => {
      const date = l.at ? new Date(l.at) : dateOf(wk, 0), key = iso(date);
      byDate.set(key, { date: new Date(date.getFullYear(), date.getMonth(), date.getDate()), n: (byDate.get(key)?.n ?? 0) + 1 });
    });
    byDate.forEach(({ date, n }) => out.push({ wk, date, day: EXTRA_DAY, stats: mk(n, n) }));
  });
  return out.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Weekly sets and number of training days per muscle group, derived from the program. */
export function muscleFrequency() {
  const map = new Map<string, { days: Set<string>; sets: number }>();
  PROGRAM.forEach(day => day.items.forEach(it => {
    const g = EX_MAP[it.exId].group;
    const e = map.get(g) ?? { days: new Set<string>(), sets: 0 };
    e.days.add(day.id); e.sets += it.sets; map.set(g, e);
  }));
  return [...map.entries()].map(([group, v]) => ({ group, days: v.days.size, sets: v.sets })).sort((a, b) => b.sets - a.sets);
}

/** Current training day: today's if scheduled, else the next upcoming one. */
export function currentDay(): { day: DayPlan; isToday: boolean } {
  const t = todayIdx();
  const exact = PROGRAM.find(d => d.weekday === t);
  if (exact) return { day: exact, isToday: true };
  return { day: PROGRAM.find(d => d.weekday > t) ?? PROGRAM[0], isToday: false };
}

export const planForWeekdayIdx = (i: number): DayPlan | undefined => PROGRAM.find(d => d.weekday === i);
