import type { AppState } from "../types";
import { addDays } from "./days";
import { pausedDays } from "./pause";
import { mondayOf, iso, weekDone } from "./progress";

/** True when the week starting on this Monday has at least one day of a marked pause. */
export const pausedWeek = (off: Set<string>, monday: string) => [0, 1, 2, 3, 4, 5, 6].some(i => off.has(addDays(monday, i)));

/** Weeks in a row with at least one completed exercise. An empty current week, or an empty week with a marked pause, does not break the run. */
export function weekStreak(s: AppState, now = new Date()): number {
  const d = mondayOf(now), off = pausedDays(s, now);
  let n = 0;
  for (let i = 0; i < 520; i++) {
    if (weekDone(s, iso(d)).length) n++;
    else if (i > 0 && !pausedWeek(off, iso(d))) break;
    d.setDate(d.getDate() - 7);
  }
  return n;
}

const MONTH = 30 * 24 * 3600 * 1000;
/** Remind once there is something worth losing and the last file is old or missing. */
export function needsBackup(s: AppState, now = Date.now()): boolean {
  const sessions = Object.keys(s.logs).filter(wk => weekDone(s, wk).length).length;
  return sessions >= 2 && now - (s.prefs.lastBackup ?? 0) > MONTH;
}
