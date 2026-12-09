import type { Log, SetEntry } from "../types";

export const emptySet = (): SetEntry => ({ w: null, r: null, done: false });
export const doneSets = (l: Log) => (l.detail ?? []).filter(s => s.done);

/** Weight x reps of a completed exercise: set by set when recorded, else the single entry times planned sets. */
export function logVolume(l: Log, planned: number): number {
  const d = doneSets(l);
  if (d.length) return d.reduce((v, s) => v + (s.w ?? 0) * (s.r ?? 0), 0);
  return (l.weight ?? 0) * (l.reps ?? 0) * planned;
}

/**
 * Applies a change to one set. The exercise-level weight/reps follow the heaviest finished set,
 * and the exercise is complete once every planned set is.
 */
export function updateSet(log: Log, index: number, change: Partial<SetEntry>, count: number, now: number): Partial<Log> {
  const detail = Array.from({ length: count }, (_, i) => ({ ...(log.detail?.[i] ?? emptySet()) }));
  detail[index] = { ...detail[index], ...change };
  const finished = detail.filter(s => s.done);
  const top = finished.reduce<SetEntry | null>((m, s) => (!m || (s.w ?? 0) > (m.w ?? 0) ? s : m), null);
  const done = finished.length === count;
  return { detail, done, ...(top ? { weight: top.w, reps: top.r } : {}), ...(done ? { at: now, sets: count } : {}) };
}

/** Upper bound of a rep target such as "8–12" or "15"; null for timed targets. */
export function topReps(target: string): number | null {
  const m = /^\s*(?:\d+\s*[–-]\s*)?(\d+)\s*$/.exec(target);
  return m ? Number(m[1]) : null;
}
