import type { Exercise } from "../types";
import type { Perf } from "./records";
import { assisted, kg, moved } from "./load";
import { lowReps, topReps } from "./sets";

export interface Advice { kind: "up" | "same" | "down"; weight: number; text: string; }

/** The weight for the next workout and the reason, from the reps and the effort of the last one. Null when there is nothing to add. */
export function advise(ex: Pick<Exercise, "id" | "group" | "equipment">, last: Perf | null, target: string): Advice | null {
  const top = topReps(target), low = lowReps(target);
  if (!last || !top || !low) return null;
  const min = last.minReps ?? 0, rated = last.sets.flatMap(s => (s.e ? [s.e] : []));
  const hard = rated.includes(3), easy = rated.length > 0 && rated.length === last.sets.length && rated.every(e => e === 1);
  const help = assisted(ex.id), w = last.weight, same = (text: string): Advice => ({ kind: "same", weight: w, text });

  if (min >= top) {
    if (hard) return same(`Keçən dəfə hər setdə ${top} təkrar etdin, amma çətin idi. Bu dəfə də ${kg(w)} ilə işlə, asanlaşanda ${help ? "köməyi azalt" : "artır"}.`);
    let next = moved(ex, w, help ? -1 : 1);
    if (easy) { const two = moved(ex, next, help ? -1 : 1); if (Math.abs(two - w) <= w * .1) next = two; } // a double step only while it stays small
    const why = `Keçən dəfə hər setdə ${top} təkrara çatdın${easy ? " və asan idi" : ""}. `;
    return { kind: "up", weight: next, text: why + (help ? (next ? `Köməkçi yükü ${kg(next)}-a endir.` : "Köməkçi yüksüz sına.") : `Texnika düzgündürsə, ${kg(next)} sına.`) };
  }
  if (hard && min > 0 && min < low) {
    const next = moved(ex, w, help ? 1 : -1);
    if (next > 0) return { kind: "down", weight: next, text: `Keçən dəfə çətin idi və ${low} təkrara çatmadın. ${help ? `Köməkçi yükü ${kg(next)}-a qaldır` : `${kg(next)} ilə işlə`}, təkrarlar tam olsun.` };
  }
  if (easy) return same(`Keçən dəfə asan idi. ${kg(w)} qalsın, hər setə 1–2 təkrar əlavə et (hədəf ${top}).`);
  if (rated.length) return same(`${kg(w)} qalsın. Hər setdə ${top} təkrara çatanda ${help ? "köməyi azalt" : "çəkini artır"}.`);
  return null;
}
