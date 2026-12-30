import type { Exercise } from "../types";
import { equipmentOf } from "./kind";
import { related } from "./related";

/** Stand-ins for a taken machine: the same muscle first, never something already in today's list. */
export function swapsFor(ex: Exercise, pool: Exercise[], today: Set<string>, n = 12): Exercise[] {
  const same = related(ex, pool.filter(e => !today.has(e.id)), 40);
  // one familiar option per kind of equipment on top, so there is always something free nearby
  const seen = new Set<string>(), first: Exercise[] = [], rest: Exercise[] = [];
  for (const e of same) { const q = equipmentOf(e.equipment); if (e.target === ex.target && !seen.has(q)) { seen.add(q); first.push(e); } else rest.push(e); }
  return [...first, ...rest].slice(0, n);
}
