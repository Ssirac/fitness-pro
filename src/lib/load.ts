import type { Exercise, Gym } from "../types";
import { plates } from "./calc";

/** How an exercise is loaded: decides the size of a weight step and whether plates are shown. */
export type Load = "bar" | "ez" | "dumbbell" | "kettlebell" | "stack" | "assist" | "body";

type Ex = Pick<Exercise, "id" | "group" | "equipment">;
/** On the assisted pull-up machine the number is the help, so a smaller one is harder. */
export const assisted = (exId: string) => exId === "assistpull";

export function loadOf(ex: Ex): Load {
  const e = ex.equipment;
  if (assisted(ex.id)) return "assist";
  if (/qantel/i.test(e)) return "dumbbell";
  if (/kettlebell|girya/i.test(e)) return "kettlebell";
  if (/^EZ /.test(e)) return "ez";
  // chains, bands and a landmine change the load, so plates per side would be wrong there
  if (/^Ştanqa/.test(e) && !/zəncir|rezin|landmine|\//.test(e)) return "bar";
  if (/disk|dolu top|yük|çəki$/i.test(e)) return "dumbbell";
  if (/kabel|maşın|blok|presi|ştanqa|t-bar/i.test(e)) return "stack";
  return "body";
}
/** A real dumbbell exercise; a loaded ball or a single plate does not follow the dumbbell rack. */
const hasBells = (ex: Ex) => /qantel/i.test(ex.equipment);
export const BAR: Partial<Record<Load, number>> = { bar: 20, ez: 10 };
export const BARS = [20, 15, 10];
export const STEPS = [2.5, 5, 7, 10]; // machine steps to choose from
export const isBar = (ex: Ex) => { const l = loadOf(ex); return l === "bar" || l === "ez"; };

/** Where "+" starts when nothing has been logged yet; a barbell starts with the empty bar. */
export const START: Record<Load, number> = { bar: 20, ez: 10, dumbbell: 5, kettlebell: 8, stack: 10, assist: 20, body: 2.5 };

const round = (n: number) => Math.round(n * 100) / 100;
/** The usual jump to the next heavier (or lighter) weight on that equipment. */
export function stepOf(ex: Ex, weight: number, dir: 1 | -1 = 1, gym?: Gym): number {
  const w = dir < 0 ? weight - .01 : weight; // 10 goes down to 9, but up to 12.5
  switch (loadOf(ex)) {
    case "dumbbell": return w < 10 ? 1 : 2.5;
    case "kettlebell": return 4;
    case "stack": return gym?.steps?.[ex.id] ?? gym?.stack ?? (w < 40 ? 2.5 : 5);
    case "assist": return gym?.steps?.[ex.id] ?? gym?.stack ?? 5;
    case "bar": return ex.group === "Ayaq" && w >= 60 ? 5 : 2.5;
    default: return 2.5;
  }
}
/** One step up or down; only weights the gym really has, when they are known. The same weight when there is nothing further. */
export function moved(ex: Ex, weight: number, dir: 1 | -1, gym?: Gym): number {
  const plain = Math.max(0, round(weight + dir * stepOf(ex, weight, dir, gym)));
  const load = loadOf(ex);
  if (load === "dumbbell" && gym?.bells?.length && hasBells(ex)) {
    const list = [...gym.bells].sort((a, b) => a - b);
    return dir > 0 ? list.find(b => b > weight) ?? weight : list.reverse().find(b => b < weight) ?? 0;
  }
  if (isBar(ex) && gym?.plates?.length) {
    const bar = barOf(ex);
    if (dir < 0 && weight <= bar) return plain;
    for (let n = Math.max(plain, bar), i = 0; i < 240; n = round(n + dir * .5), i++) {
      if (n <= bar) return bar;
      if (!plates(n, bar, gym.plates).rest) return n;
    }
    return weight;
  }
  return plain;
}
/** Where "+" starts when nothing has been logged yet. */
export function startOf(ex: Ex, gym?: Gym): number {
  if (isBar(ex)) return barOf(ex);
  const load = loadOf(ex), first = START[load];
  if (load === "dumbbell" && gym?.bells?.length && hasBells(ex)) return [...gym.bells].sort((a, b) => Math.abs(a - first) - Math.abs(b - first) || a - b)[0];
  return first;
}
export const kg = (n: number) => `${String(round(n)).replace(".", ",")} kq`;

const KEY = "fitnesspro.bar";
const read = (): Record<string, number> => { try { const o = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
/** The bar the person uses for an exercise; remembered on this device. */
export const barOf = (ex: Ex): number => { const b = read()[ex.id]; return BARS.includes(b) ? b : BAR[loadOf(ex)] ?? 20; };
export function saveBar(exId: string, bar: number) { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [exId]: bar })); } catch { /* the usual bar is shown next time */ } }
