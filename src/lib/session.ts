import type { AppState, DayPlan } from "../types";
import { EX_MAP } from "../data/exercises";
import { PROGRAM } from "../data/program";
import { bestWeight } from "./records";
import { extraDone, getLog, ik, slot } from "./progress";

export interface Summary { done: number; sets: number; volume: number; minutes: number; records: number; }

export function sessionSummary(s: AppState, wk: string, day: DayPlan): Summary {
  let done = 0, sets = 0, volume = 0, records = 0;
  const times: number[] = [];
  day.items.forEach((it, i) => {
    const l = getLog(s, wk, day.id, it.exId, ik(it, i));
    if (!l.done) return;
    done++; sets += it.sets;
    if (l.at) times.push(l.at);
    if (!l.weight) return;
    if (l.reps) volume += l.weight * l.reps * it.sets;
    const best = bestWeight(s, it.exId, `${wk}|${slot(day.id, it.exId, ik(it, i))}`);
    if (best > 0 && l.weight > best) records++;
  });
  const minutes = times.length > 1 ? Math.round((Math.max(...times) - Math.min(...times)) / 60000) : 0;
  return { done, sets, volume: Math.round(volume), minutes, records };
}

/** Completed sets per muscle group in one week, extra workout included. */
export function setsByMuscle(s: AppState, wk: string): { group: string; sets: number }[] {
  const map = new Map<string, number>();
  const add = (exId: string, n: number) => { const g = EX_MAP[exId]?.group; if (g) map.set(g, (map.get(g) ?? 0) + n); };
  PROGRAM.forEach(day => day.items.forEach((it, i) => { if (getLog(s, wk, day.id, it.exId, ik(it, i)).done) add(it.exId, it.sets); }));
  extraDone(s, wk).forEach(l => add(l.exId, l.sets));
  return [...map.entries()].map(([group, sets]) => ({ group, sets })).sort((a, b) => b.sets - a.sets);
}
