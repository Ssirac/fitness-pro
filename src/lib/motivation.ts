import type { AppState } from "../types";
import { BASE, EXTRA_ID, isCustomId, PROGRAM } from "../data/program";
import { oneRM } from "./calc";
import { addDays, allDone, daysBetween as days, trainingDays } from "./days";
import { pausedDays } from "./pause";
import { assisted } from "./load";
import { bestWeight, entries, type Perf } from "./records";
import { completedDays, iso, weekDone, weekKey, weekVolume, type DoneSet } from "./progress";
import { pausedWeek, weekStreak } from "./streak";

export { allDone, trainingDays };
/** The longest pause the weekly program allows between two workouts, plus one spare day. */
export function allowedGap(weekdays: number[]): number {
  const d = [...new Set(weekdays)].sort((a, b) => a - b);
  if (!d.length) return 7;
  return Math.max(...d.map((x, i) => (i + 1 < d.length ? d[i + 1] - x : d[0] + 7 - x))) + 1;
}

/** Training days in a row without a gap longer than the program plans. Days of a marked pause are not counted in the gap. */
export function dayStreak(s: AppState, now = new Date(), gap = allowedGap(PROGRAM.map(p => p.weekday))): number {
  const list = trainingDays(s);
  if (!list.length) return 0;
  const off = [...pausedDays(s, now)], today = iso(now), end = list[list.length - 1];
  const idle = (a: string, b: string) => days(a, b) - off.filter(d => d > a && d < b).length;
  if (idle(end, today) - (off.includes(today) && today > end ? 1 : 0) > gap) return 0;
  let n = 1;
  for (let i = list.length - 1; i > 0 && idle(list[i - 1], list[i]) <= gap; i--) n++;
  return n;
}

/** Workouts done in a week: at least half of the planned exercises, or three extra ones. At most one per calendar day. */
export function weekSessions(s: AppState, wk: string): number {
  const by = new Map<string, DoneSet[]>();
  weekDone(s, wk).forEach(l => by.set(l.session, [...(by.get(l.session) ?? []), l]));
  const out = new Set<string>();
  by.forEach((list, id) => {
    const planned = id === EXTRA_ID ? 6 : (isCustomId(id) ? s.custom[id] : BASE.find(b => b.id === id.split("~")[0])?.items)?.length ?? 6;
    if (id === EXTRA_ID) { // extra work has no fixed day, so it is counted per date
      const day = new Map<string, number>();
      list.forEach(l => { const k = l.at ? iso(new Date(l.at)) : id; day.set(k, (day.get(k) ?? 0) + 1); });
      day.forEach((n, k) => { if (n >= 3) out.add(k); });
    } else if (list.length * 2 >= planned) { const at = Math.max(0, ...list.map(l => l.at ?? 0)); out.add(at ? iso(new Date(at)) : id); }
  });
  return out.size;
}
export const weekTarget = (s: AppState): number => s.prefs.weekGoal ?? PROGRAM.length;

/** The strongest set of a week by estimated one-rep max. */
export function weekTop(s: AppState, wk: string): { exId: string; weight: number; reps: number } | null {
  let best: { exId: string; weight: number; reps: number } | null = null, top = 0;
  for (const l of weekDone(s, wk)) {
    if (assisted(l.exId)) continue;
    const sets = (l.detail ?? []).filter(x => x.done && x.w).map(x => ({ w: x.w!, r: x.r ?? 1 }));
    for (const x of sets.length ? sets : l.weight ? [{ w: l.weight, r: l.reps ?? 1 }] : []) {
      const e = oneRM(x.w, Math.min(x.r, 30));
      if (e > top) { top = e; best = { exId: l.exId, weight: x.w, reps: x.r }; }
    }
  }
  return best;
}

/** How many times a personal best was beaten (the first result of an exercise is the baseline, not a record). */
export function recordCount(s: AppState): number {
  let n = 0;
  for (const id of new Set(allDone(s).filter(l => l.weight && !assisted(l.exId)).map(l => l.exId))) {
    let best = 0;
    for (const p of [...entries(s, id)].reverse()) { if (best && p.weight > best) n++; best = Math.max(best, p.weight); }
  }
  return n;
}

export interface Badge { id: string; name: string; hint: string; icon: "dumbbell" | "flame" | "weight" | "trophy" | "check"; have: number; need: number; }
export const earned = (b: Badge) => b.have >= b.need;

/** Medals are derived from the logs, so they can never drift from what was really done. */
export function badges(s: AppState): Badge[] {
  const n = trainingDays(s).length, weeks = Object.keys(s.logs), streak = longestWeeks(s);
  const kg = weeks.reduce((v, w) => v + weekVolume(s, w), 0), rec = recordCount(s);
  const full = weeks.filter(w => completedDays(s, w) >= PROGRAM.length && PROGRAM.length > 0).length;
  const mk = (id: string, name: string, hint: string, icon: Badge["icon"], have: number, need: number): Badge => ({ id, name, hint, icon, have: Math.min(have, need), need });
  return [
    mk("w1", "İlk addım", "İlk məşqini tamamla", "dumbbell", n, 1),
    mk("w10", "Vərdiş", "10 məşq günü", "dumbbell", n, 10),
    mk("w25", "Sabit", "25 məşq günü", "dumbbell", n, 25),
    mk("w50", "Dəmir intizam", "50 məşq günü", "dumbbell", n, 50),
    mk("w100", "Yüzlük", "100 məşq günü", "dumbbell", n, 100),
    mk("full", "Tam həftə", "Həftənin bütün məşqlərini bitir", "check", full, 1),
    mk("s2", "2 həftə ardıcıl", "İki həftə fasiləsiz məşq", "flame", streak, 2),
    mk("s4", "Bir ay ardıcıl", "4 həftə fasiləsiz məşq", "flame", streak, 4),
    mk("s12", "Üç ay ardıcıl", "12 həftə fasiləsiz məşq", "flame", streak, 12),
    mk("r1", "İlk rekord", "Öz ən yaxşı çəkini keç", "trophy", rec, 1),
    mk("r10", "Rekordçu", "10 dəfə rekord yenilə", "trophy", rec, 10),
    mk("v10", "10 ton", "Cəmi 10 000 kq qaldır", "weight", kg, 10_000),
    mk("v100", "100 ton", "Cəmi 100 000 kq qaldır", "weight", kg, 100_000)
  ];
}

/** Longest run of weeks with training, current or past. */
export function longestWeeks(s: AppState): number {
  const w = Object.keys(s.logs).filter(k => weekDone(s, k).length).sort();
  const off = pausedDays(s);
  const joined = (a: string, b: string) => { for (let d = addDays(a, 7); d < b; d = addDays(d, 7)) if (!pausedWeek(off, d)) return false; return true; };
  let best = 0, run = 0;
  w.forEach((k, i) => { run = i && joined(w[i - 1], k) ? run + 1 : 1; best = Math.max(best, run); });
  return Math.max(best, weekStreak(s));
}

const strength = (p: Perf) => (p.sets.length ? Math.max(...p.sets.map(x => oneRM(x.w ?? 0, Math.min(x.r ?? 1, 30)))) : oneRM(p.weight, Math.min(p.reps ?? 1, 30)));

export interface Plateau { exId: string; weeks: number; weight: number; lighter: number; }

/** No progress in weight or reps over the last three trained weeks, compared with everything before them. */
export function plateau(s: AppState, exId: string, now = new Date()): Plateau | null {
  if (assisted(exId)) return null;
  const by = new Map<string, { e: number; w: number }>();
  for (const p of entries(s, exId)) { const e = strength(p), c = by.get(p.wk); if (!c || e > c.e) by.set(p.wk, { e, w: p.weight }); }
  const wks = [...by.keys()].sort();
  if (wks.length < 4 || days(wks[wks.length - 1], weekKey(now)) > 14) return null;
  const last = wks.slice(-3), before = Math.max(...wks.slice(0, -3).map(w => by.get(w)!.e)), recent = Math.max(...last.map(w => by.get(w)!.e));
  const weight = by.get(last[2])!.w;
  if (recent > before * 1.005 || weight < 5) return null;
  // already training lighter on purpose: do not nag during a deload week
  if (by.get(last[2])!.e < before * .93) return null;
  return { exId, weeks: 3, weight, lighter: Math.round((weight * .9) / 2.5) * 2.5 };
}
export const plateaus = (s: AppState, now = new Date()): Plateau[] =>
  [...new Set(allDone(s).filter(l => l.weight).map(l => l.exId))].flatMap(id => plateau(s, id, now) ?? []);

export interface GoalProgress { exId: string; target: number; best: number; pct: number; left: number; }
/** The best logged weight against the target. */
export function goalOf(s: AppState, exId: string): GoalProgress | null {
  const target = s.goals[exId];
  if (!target) return null;
  const best = bestWeight(s, exId);
  const pct = best >= target ? 100 : Math.min(99, Math.round((best / target) * 100));
  return { exId, target, best, pct, left: Math.max(0, Math.round((target - best) * 100) / 100) };
}
