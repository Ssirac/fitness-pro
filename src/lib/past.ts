import type { AppState, Log } from "../types";
import { EX_MAP } from "../data/exercises";
import { EXTRA_ID } from "../data/program";
import { ik, iso, type HistoryEntry } from "./progress";
import { doneSets, logVolume } from "./sets";
import { spanMinutes } from "./session";

/** The logged exercises of one workout in the order they were started. Extra work is told apart by its calendar day. */
export function pastKeys(s: AppState, h: HistoryEntry): string[] {
  return Object.entries(s.logs[h.wk] ?? {}).filter(([k, l]) => {
    const [session, , exId] = k.split(":");
    if (session !== h.day.id || !EX_MAP[exId] || !(l.done || doneSets(l).length)) return false;
    const at = l.at ?? l.from;
    return session !== EXTRA_ID || !at || iso(new Date(at)) === iso(h.date);
  }).map(([k]) => k);
}

/** Planned sets and reps of a logged exercise; an exercise that has left the program keeps what its log says. */
export function pastPlan(h: HistoryEntry, key: string, l: Log): { count: number; reps: string } {
  const [, item] = key.split(":"), it = h.day.items.find((x, i) => ik(x, i) === item);
  return { count: l.detail?.length || l.sets || it?.sets || 1, reps: it?.reps ?? "" };
}

/** The time a correction is saved under: never now, so the workout stays on its own day. */
export const pastTime = (h: HistoryEntry, l: Log): number => l.at ?? l.from ?? h.date.getTime() + 12 * 3600_000;

export function pastTotals(h: HistoryEntry, logs: [string, Log][]) {
  let sets = 0, volume = 0;
  logs.forEach(([k, l]) => { const n = doneSets(l).length || (l.done ? pastPlan(h, k, l).count : 0); sets += n; if (n) volume += logVolume(l, n); });
  return { sets, volume: Math.round(volume), minutes: spanMinutes(logs.map(([, l]) => l).filter(l => l.done)) };
}
