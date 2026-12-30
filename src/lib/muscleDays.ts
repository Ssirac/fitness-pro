import type { DayPlan, Muscle } from "../types";
import { EX_MAP } from "../data/exercises";

export interface DayMuscle { group: Muscle; sets: number; targets: string[]; }
/** Muscle groups of one day with their sets and exact targets, most sets first. */
export function dayMuscles(day: Pick<DayPlan, "items">): DayMuscle[] {
  const map = new Map<Muscle, DayMuscle>();
  day.items.forEach(it => {
    const e = EX_MAP[it.exId]; if (!e) return;
    const m = map.get(e.group) ?? { group: e.group, sets: 0, targets: [] };
    m.sets += it.sets;
    if (e.target !== e.group && !m.targets.includes(e.target)) m.targets.push(e.target);
    map.set(e.group, m);
  });
  return [...map.values()].sort((a, b) => b.sets - a.sets);
}
