import type { Exercise } from "../types";
import { equipmentOf } from "./kind";

/** Other movements for the same muscle: same target first, then different equipment, so there is always a swap at hand. */
export function related(ex: Exercise, pool: Exercise[], n = 6): Exercise[] {
  const eq = equipmentOf(ex.equipment);
  const score = (e: Exercise) => (e.target === ex.target ? 4 : 0) + (equipmentOf(e.equipment) !== eq ? 1 : 0) + e.secondary.filter(s => ex.secondary.includes(s)).length * .5;
  return pool.filter(e => e.id !== ex.id && e.group === ex.group && e.name !== ex.name)
    .map((e, i) => ({ e, s: score(e), i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n).map(x => x.e);
}
