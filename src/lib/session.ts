import type { AppState, DayPlan, Log } from "../types";
import { EX_MAP } from "../data/exercises";
import { bestWeight } from "./records";
import { doneSets, logVolume } from "./sets";
import { dayIn, getLog, ik, iso, slot, weekDone } from "./progress";

export interface Summary { done: number; sets: number; volume: number; minutes: number; records: number; }

/** First finished set to last finished exercise. A gap of over 4 hours is a forgotten tick, not training. */
export function spanMinutes(list: Pick<Log, "at" | "from">[]): number {
  const t = list.flatMap(l => (l.at ? [l.from && l.from < l.at ? l.from : l.at, l.at] : []));
  if (t.length < 2) return 0;
  const min = Math.round((Math.max(...t) - Math.min(...t)) / 60000);
  return min <= 240 ? min : 0;
}

/** Training time of one week, session by session and day by day. */
export function weekMinutes(s: AppState, wk: string): number {
  const by = new Map<string, Log[]>();
  weekDone(s, wk).forEach(l => { if (l.at) { const k = `${l.session}@${iso(new Date(l.at))}`; by.set(k, [...(by.get(k) ?? []), l]); } });
  return [...by.values()].reduce((n, l) => n + spanMinutes(l), 0);
}

export function sessionSummary(s: AppState, wk: string, plan: DayPlan): Summary {
  const day = dayIn(s, wk, plan);
  let done = 0, sets = 0, volume = 0, records = 0;
  const times: Log[] = [];
  day.items.forEach((it, i) => {
    const l = getLog(s, wk, day.id, it.exId, ik(it, i));
    if (!l.done) return;
    done++; sets += doneSets(l).length || it.sets;
    volume += logVolume(l, it.sets);
    if (l.at) times.push(l);
    if (!l.weight) return;
    const best = bestWeight(s, it.exId, `${wk}|${slot(day.id, it.exId, ik(it, i))}`);
    if (best > 0 && l.weight > best) records++;
  });
  return { done, sets, volume: Math.round(volume), minutes: spanMinutes(times), records };
}

/** Completed sets per muscle group in one week, extra workout included. */
export function setsByMuscle(s: AppState, wk: string): { group: string; sets: number }[] {
  const map = new Map<string, number>();
  const add = (exId: string, n: number) => { const g = EX_MAP[exId]?.group; if (g) map.set(g, (map.get(g) ?? 0) + n); };
  weekDone(s, wk).forEach(l => add(l.exId, l.sets));
  return [...map.entries()].map(([group, sets]) => ({ group, sets })).sort((a, b) => b.sets - a.sets);
}
