import type { AppState } from "../types";
import { isCustomId } from "../data/program";
import { DEFAULT, normalize } from "./state";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Key-order independent comparison text. */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (isObj(v)) return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
  return JSON.stringify(v) ?? "undefined";
}
export const same = (a: unknown, b: unknown) => stable(a) === stable(b);

/** Array items are matched by value (favourite ids) or by uid (added exercises). */
const idOf = (x: unknown): string | null => (typeof x === "string" ? x : isObj(x) && typeof x.uid === "string" ? x.uid : null);

function merge(base: unknown, local: unknown, remote: unknown, preferLocal: boolean, path: string[]): unknown {
  if (same(local, remote) || same(remote, base)) return local;
  if (same(local, base)) return remote;
  // Both sides changed. The schedule and the self-built week are one choice each, so they are never mixed.
  const atomic = path[0] === "schedule" || path[0] === "program";
  if (!atomic && isObj(local) && isObj(remote)) {
    if (typeof local.done === "boolean" && typeof remote.done === "boolean") { // a logged exercise: newest wins
      const l = Number(local.at ?? 0), r = Number(remote.at ?? 0);
      return l === r ? (preferLocal ? local : remote) : l > r ? local : remote;
    }
    const b = isObj(base) ? base : {};
    const out: Obj = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const v = merge(b[k], local[k], remote[k], preferLocal, [...path, k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (!atomic && Array.isArray(local) && Array.isArray(remote) && [...local, ...remote].every(x => idOf(x) !== null)) {
    const map = (a: unknown) => Object.fromEntries((Array.isArray(a) ? a : []).map(x => [idOf(x)!, x]));
    const out = merge(map(base), map(local), map(remote), preferLocal, [...path, "#"]) as Obj;
    const order = [...new Set([...(preferLocal ? local : remote), ...(preferLocal ? remote : local)].map(x => idOf(x)!))];
    return order.filter(id => id in out).map(id => out[id]);
  }
  return preferLocal ? local : remote;
}

/**
 * Three-way merge. `base` is what both sides had at the last sync, or null on the first sync of a device,
 * where the defaults stand in (so an empty phone takes the cloud copy) and the cloud wins real conflicts.
 */
export function mergeStates(base: AppState | null, local: AppState, remote: AppState): AppState {
  const from = base ?? DEFAULT, out = merge(from, local, remote, base !== null, []) as AppState;
  // Two different self-built weeks: the days belong to the week that won, they are never a mix of both.
  if (![local, remote].some(s => same(s.program, from.program)) && !same(local.program, remote.program)) {
    const won = base !== null ? local : remote, days = (c: AppState["custom"], own: boolean) => Object.entries(c).filter(([k]) => isCustomId(k) === own);
    out.custom = Object.fromEntries([...days(out.custom, false), ...days(won.custom, true)]);
  }
  return normalize(out);
}
