import type { AppState, DayPlan, Log, PlanItem } from "../types";
import { doneSets, logVolume } from "./sets";
import { BASE, EXTRA_DAY, EXTRA_ID, PROGRAM, WEEKDAYS, isCustomId } from "../data/program";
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

/** The day as it is trained in one week: exercises swapped for that week take the original's place. */
export function dayIn(s: AppState, wk: string, day: DayPlan): DayPlan {
  const m = s.swaps[wk];
  if (!m || !day.items.some((it, i) => m[`${day.id}:${ik(it, i)}`])) return day;
  return { ...day, items: day.items.map((it, i) => { const id = m[`${day.id}:${ik(it, i)}`]; return id && EX_MAP[id] ? { ...it, exId: id } : it; }) };
}

export interface Stats { done: number; total: number; pct: number; }
const mk = (done: number, total: number): Stats => ({ done, total, pct: total ? Math.round((done / total) * 100) : 0 });

export function dayStats(s: AppState, wk: string, day: DayPlan): Stats {
  const done = dayIn(s, wk, day).items.filter((it, i) => getLog(s, wk, day.id, it.exId, ik(it, i)).done).length;
  return mk(done, day.items.length);
}
export function weekStats(s: AppState, wk: string): Stats {
  let d = 0, t = 0;
  PROGRAM.forEach(day => { const x = dayStats(s, wk, day); d += x.done; t += x.total; });
  return mk(d, t);
}
export const completedDays = (s: AppState, wk: string) => PROGRAM.filter(d => { const x = dayStats(s, wk, d); return x.total > 0 && x.done === x.total; }).length;

export interface DoneSet extends Log { exId: string; sets: number; session: string; }

/** Every completed entry of a week, read from the logs so that changing the schedule never loses history. */
export function weekDone(s: AppState, wk: string): DoneSet[] {
  const out: DoneSet[] = [];
  Object.entries(s.logs[wk] ?? {}).forEach(([key, l]) => {
    if (!l.done) return;
    const [session, item, exId] = key.split(":");
    const plan = session === EXTRA_ID
      ? EXTRA_DAY.items.find(i => i.uid === item)
      : isCustomId(session) ? s.custom[session]?.find(i => i.uid === item)
      : BASE.find(b => b.id === session.split("~")[0])?.items[Number(item)];
    out.push({ ...l, exId, session, sets: doneSets(l).length || (l.sets ?? plan?.sets ?? 1) });
  });
  return out;
}

export const weekVolume = (s: AppState, wk: string): number =>
  Math.round(weekDone(s, wk).reduce((v, l) => v + logVolume(l, l.sets), 0));

/** Last N week keys ending with the current week. */
export function recentWeeks(n: number): string[] {
  const out: string[] = []; const m = mondayOf(new Date());
  for (let i = n - 1; i >= 0; i--) { const d = new Date(m); d.setDate(d.getDate() - 7 * i); out.push(iso(d)); }
  return out;
}

export interface HistoryEntry { wk: string; date: Date; day: DayPlan; stats: Stats; }
export function history(s: AppState): HistoryEntry[] {
  const out: HistoryEntry[] = [];
  Object.keys(s.logs).forEach(wk => {
    const bySession = new Map<string, DoneSet[]>();
    weekDone(s, wk).forEach(l => {
      // extra work is grouped per calendar day, program work per scheduled session
      const key = l.session === EXTRA_ID ? `${EXTRA_ID}@${l.at ? iso(new Date(l.at)) : wk}` : l.session;
      bySession.set(key, [...(bySession.get(key) ?? []), l]);
    });
    bySession.forEach((list, key) => {
      const extra = key.startsWith(EXTRA_ID);
      const own = isCustomId(key);
      const base = extra ? EXTRA_DAY : own
        ? { id: key, base: "extra" as const, weekday: +key[1], label: "FƏRDİ", name: WEEKDAYS[+key[1]], focus: s.program?.days[key[1]]?.trim() || "Fərdi məşq", groups: [], items: s.custom[key] ?? [] } satisfies DayPlan
        : BASE.find(b => b.id === key.split("~")[0]);
      if (!base) return;
      const at = Math.max(0, ...list.map(l => l.at ?? 0));
      const when = at ? new Date(at) : dateOf(wk, Math.max(0, base.weekday));
      out.push({
        wk, date: new Date(when.getFullYear(), when.getMonth(), when.getDate()),
        day: extra ? EXTRA_DAY : { ...base, id: key },
        stats: mk(list.length, extra ? list.length : Math.max(list.length, base.items.length))
      });
    });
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
