import type { Exercise } from "../types";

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
export const BAR: Partial<Record<Load, number>> = { bar: 20, ez: 10 };
export const BARS = [20, 15, 10];

/** Where "+" starts when nothing has been logged yet; a barbell starts with the empty bar. */
export const START: Record<Load, number> = { bar: 20, ez: 10, dumbbell: 5, kettlebell: 8, stack: 10, assist: 20, body: 2.5 };

const round = (n: number) => Math.round(n * 100) / 100;
/** The usual jump to the next heavier (or lighter) weight on that equipment. */
export function stepOf(ex: Ex, weight: number, dir: 1 | -1 = 1): number {
  const w = dir < 0 ? weight - .01 : weight; // 10 goes down to 9, but up to 12.5
  switch (loadOf(ex)) {
    case "dumbbell": return w < 10 ? 1 : 2.5;
    case "kettlebell": return 4;
    case "stack": return w < 40 ? 2.5 : 5;
    case "assist": return 5;
    case "bar": return ex.group === "Ayaq" && w >= 60 ? 5 : 2.5;
    default: return 2.5;
  }
}
export const moved = (ex: Ex, weight: number, dir: 1 | -1) => Math.max(0, round(weight + dir * stepOf(ex, weight, dir)));
export const kg = (n: number) => `${String(round(n)).replace(".", ",")} kq`;

const KEY = "fitnesspro.bar";
const read = (): Record<string, number> => { try { const o = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
/** The bar the person uses for an exercise; remembered on this device. */
export const barOf = (ex: Ex): number => { const b = read()[ex.id]; return BARS.includes(b) ? b : BAR[loadOf(ex)] ?? 20; };
export function saveBar(exId: string, bar: number) { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [exId]: bar })); } catch { /* the usual bar is shown next time */ } }
