import type { AppState } from "../types";
import { dateOf, iso, weekDone, type DoneSet } from "./progress";

export interface Dated extends DoneSet { date: Date; wk: string; }

/** Every completed exercise ever, with the calendar day it was done on. */
export const allDone = (s: AppState): Dated[] =>
  Object.keys(s.logs).flatMap(wk => weekDone(s, wk).map(l => ({ ...l, wk, date: l.at ? new Date(l.at) : dateOf(wk, 0) })));

/** Calendar days with training, oldest first. */
export const trainingDays = (s: AppState): string[] => [...new Set(allDone(s).map(l => iso(l.date)))].sort();

/** Whole days from one ISO date to another. */
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
/** The ISO date n days later (or earlier). */
export function addDays(d: string, n: number): string { const [y, m, x] = d.split("-").map(Number); return iso(new Date(y, m - 1, x + n)); }
