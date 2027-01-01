import type { AppState } from "../types";
import { daysBetween, trainingDays } from "./days";
import { pausedDays } from "./pause";
import { iso } from "./progress";

export interface Layoff { days: number; /* share of the weight to take off */ cut: number; }

/**
 * The longest break from ALL training between two moments, when it was long enough to lose strength.
 * Skipping one exercise while training others is not a break. An illness counts from one week.
 */
export function layoff(s: AppState, from: number, to: number): Layoff | null {
  const a = iso(new Date(from)), b = iso(new Date(to));
  if (daysBetween(a, b) < 7) return null;
  const list = [a, ...trainingDays(s).filter(d => d > a && d < b), b];
  const sick = pausedDays(s, new Date(to), "sick");
  let best: Layoff | null = null;
  for (let i = 1; i < list.length; i++) {
    const days = daysBetween(list[i - 1], list[i]);
    const ill = days >= 7 && [...sick].some(d => d > list[i - 1] && d < list[i]);
    if (days < 14 && !ill) continue;
    if (!best || days > best.days) best = { days, cut: days >= 56 ? .3 : days >= 28 ? .2 : .1 };
  }
  return best;
}
/** "3 həftə", "2 ay" or, under two weeks, "10 gün". */
export const span = (days: number) => (days < 14 ? `${days} gün` : days < 60 ? `${Math.floor(days / 7)} həftə` : `${Math.floor(days / 30)} ay`);
