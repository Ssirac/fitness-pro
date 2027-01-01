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
 * and the exercise is complete once every planned set is. Correcting a finished exercise keeps the time it was done at.
 */
export function updateSet(log: Log, index: number, change: Partial<SetEntry>, count: number, now: number): Partial<Log> {
  const detail = Array.from({ length: count }, (_, i) => ({ ...(log.detail?.[i] ?? emptySet()) }));
  detail[index] = { ...detail[index], ...change };
  const finished = detail.filter(s => s.done);
  const top = finished.reduce<SetEntry | null>((m, s) => (!m || (s.w ?? 0) > (m.w ?? 0) ? s : m), null);
  const done = finished.length === count;
  return { detail, done, ...(change.done && !log.from ? { from: now } : {}), ...(top ? { weight: top.w, reps: top.r } : {}), ...(done ? { at: log.done && log.at ? log.at : now, sets: count } : {}) };
}

/** Upper bound of a rep target such as "8–12" or "15"; null for timed targets. */
export function topReps(target: string): number | null {
  const m = /^\s*(?:\d+\s*[–-]\s*)?(\d+)\s*$/.exec(target);
  return m ? Number(m[1]) : null;
}

/** Lower bound of a rep target; equal to the upper one for a single number. */
export const lowReps = (target: string): number | null => (topReps(target) === null ? null : parseInt(target.trim(), 10));

/**
 * What a set most likely is before it is typed. While the workout matches the last one, it is the same set last time;
 * once the person does something different, it follows the previous set.
 */
export function suggest(rows: SetEntry[], i: number, last: SetEntry[] = [], weight?: number | null, reps?: number | null): { w: number | null; r: number | null } {
  const guess = (k: "w" | "r", usual?: number | null) => {
    if (rows[i][k] !== null) return rows[i][k];
    let j = i - 1;
    while (j >= 0 && rows[j][k] === null) j--;
    return (j >= 0 && last[j]?.[k] !== rows[j][k] ? rows[j][k] : last[i]?.[k] ?? (j >= 0 ? rows[j][k] : null)) ?? usual ?? null;
  };
  return { w: guess("w", weight), r: guess("r", reps) };
}

/** The rows shown for an exercise; one that was ticked as a whole counts as all sets done. */
export const setRows = (l: Log, count: number): SetEntry[] =>
  Array.from({ length: count }, (_, i) => l.detail?.[i] ?? (l.done && !l.detail ? { w: l.weight, r: l.reps, done: true } : emptySet()));

/** Ticks every open set at once with the suggested numbers. */
export function finishSets(rows: SetEntry[], last?: SetEntry[], weight?: number | null, reps?: number | null): SetEntry[] {
  const out = rows.map(r => ({ ...r }));
  out.forEach((_, i) => { if (!out[i].done) out[i] = { ...suggest(out, i, last, weight, reps), done: true }; });
  return out;
}
