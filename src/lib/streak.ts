import type { AppState } from "../types";
import { mondayOf, iso, weekDone } from "./progress";

/** Weeks in a row with at least one completed exercise. An empty current week does not break the run yet. */
export function weekStreak(s: AppState, now = new Date()): number {
  const d = mondayOf(now);
  let n = 0;
  for (let i = 0; i < 520; i++) {
    if (weekDone(s, iso(d)).length) n++;
    else if (i > 0) break;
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
