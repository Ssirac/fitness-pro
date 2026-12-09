import type { AppState } from "../types";

export interface Perf { weight: number; reps: number | null; wk: string; at: number; }

/** All completed logs for one exercise, newest first. `skip` = "week|slotKey" to ignore. */
function entries(s: AppState, exId: string, skip?: string): Perf[] {
  const out: Perf[] = [];
  for (const [wk, week] of Object.entries(s.logs)) {
    for (const [key, l] of Object.entries(week)) {
      if (!key.endsWith(":" + exId) || !l.done || !l.weight || `${wk}|${key}` === skip) continue;
      out.push({ weight: l.weight, reps: l.reps, wk, at: l.at ?? Date.parse(wk) });
    }
  }
  return out.sort((a, b) => b.at - a.at);
}
export const lastPerformance = (s: AppState, exId: string, skip?: string): Perf | null => entries(s, exId, skip)[0] ?? null;
export const bestWeight = (s: AppState, exId: string, skip?: string): number => entries(s, exId, skip).reduce((m, e) => Math.max(m, e.weight), 0);
