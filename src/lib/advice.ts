import type { Exercise, Gym } from "../types";
import type { Perf } from "./records";
import { assisted, isBar, barOf, kg, moved } from "./load";
import { span, type Layoff } from "./layoff";
import { lowReps, topReps } from "./sets";

export interface Advice { kind: "up" | "same" | "down" | "back"; weight: number; text: string; }
/** What else is known: the weights of the gym, a long break since the last workout, and the weight used before a break that has just ended. */
export interface Extra { gym?: Gym; away?: Layoff | null; before?: number | null; }
type Ex = Pick<Exercise, "id" | "group" | "equipment">;

/** An available weight close to `target`, always lighter than `w`; `w` itself when there is none. */
export function lighter(ex: Ex, w: number, target: number, gym?: Gym): number {
  const low = isBar(ex) && w >= barOf(ex) ? barOf(ex) : 0;
  let n = moved(ex, w, -1, gym);
  while (n > target) { const m = moved(ex, n, -1, gym); if (m <= 0 || m >= n || m < low || target - m > n - target) break; n = m; }
  return n > 0 && n >= low && n < w ? n : w;
}

/** The weight for the next workout and the reason, from the reps, the effort and the time since the last one. Null when there is nothing to add. */
export function advise(ex: Ex, last: Perf | null, target: string, { gym, away, before }: Extra = {}): Advice | null {
  const top = topReps(target), low = lowReps(target);
  if (!last || !top || !low) return null;
  const min = last.minReps ?? 0, rated = last.sets.flatMap(s => (s.e ? [s.e] : []));
  const hard = rated.includes(3), easy = rated.length > 0 && rated.length === last.sets.length && rated.every(e => e === 1);
  const help = assisted(ex.id), w = last.weight, same = (text: string): Advice => ({ kind: "same", weight: w, text });

  if (away) {
    const since = `${span(away.days)} məşq etməmisən. `;
    if (help) { const n = moved(ex, w, 1, gym); return { kind: "back", weight: n, text: `${since}Bu dəfə kömək bir az çox olsun: ${kg(n)}. Növbəti məşqdə azaldarsan.` }; }
    const n = lighter(ex, w, w * (1 - away.cut), gym);
    return { kind: "back", weight: n, text: since + (n < w ? `Yumşaq başla: ${kg(w)} əvəzinə ${kg(n)}. Yaxşı getsə, sonra öz çəkinə qayıdarsan.` : `${kg(w)} qalsın, amma yorulmadan 2–3 təkrar əvvəl dayan.`) };
  }
  // the first workout after a break went well: back to the old weight, in two steps when it is far away
  if (!help && before && before > w && !hard && min >= low) {
    const next = w >= before * .85 ? before : moved(ex, lighter(ex, before, (w + before) / 2, gym), 1, gym) < before ? lighter(ex, before, (w + before) / 2, gym) : before;
    if (next > w) return { kind: "up", weight: next, text: `Fasilədən sonrakı məşq yaxşı keçdi. ${next === before ? `Əvvəlki çəkinə qayıt: ${kg(next)}.` : `Əvvəlki çəkin ${kg(before)} idi, bu dəfə ${kg(next)} sına.`}` };
  }
  if (min >= top) {
    if (hard) return same(`Keçən dəfə hər setdə ${top} təkrar etdin, amma çətin idi. Bu dəfə də ${kg(w)} ilə işlə, asanlaşanda ${help ? "köməyi azalt" : "artır"}.`);
    let next = moved(ex, w, help ? -1 : 1, gym);
    if (next === w) return same(`Keçən dəfə hər setdə ${top} təkrara çatdın, amma zalında daha ağırı yoxdur. ${kg(w)} ilə təkrarı artır və ya yavaş endir.`);
    if (easy) { const two = moved(ex, next, help ? -1 : 1, gym); if (Math.abs(two - w) <= w * .1) next = two; } // a double step only while it stays small
    const why = `Keçən dəfə hər setdə ${top} təkrara çatdın${easy ? " və asan idi" : ""}. `;
    return { kind: "up", weight: next, text: why + (help ? (next ? `Köməkçi yükü ${kg(next)}-a endir.` : "Köməkçi yüksüz sına.") : `Texnika düzgündürsə, ${kg(next)} sına.`) };
  }
  if (hard && min > 0 && min < low) {
    const next = help ? moved(ex, w, 1, gym) : lighter(ex, w, w, gym);
    if (next !== w) return { kind: "down", weight: next, text: `Keçən dəfə çətin idi və ${low} təkrara çatmadın. ${help ? `Köməkçi yükü ${kg(next)}-a qaldır` : `${kg(next)} ilə işlə`}, təkrarlar tam olsun.` };
  }
  if (easy) return same(`Keçən dəfə asan idi. ${kg(w)} qalsın, hər setə 1–2 təkrar əlavə et (hədəf ${top}).`);
  if (rated.length) return same(`${kg(w)} qalsın. Hər setdə ${top} təkrara çatanda ${help ? "köməyi azalt" : "çəkini artır"}.`);
  return null;
}
