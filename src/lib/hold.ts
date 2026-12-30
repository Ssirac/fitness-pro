/** Countdown for exercises held for time. Stamps, not ticks, so a slow or sleeping screen cannot stretch the hold. */
export const PREP = 3; // seconds to get into position
/** Seconds to hold: what this set is set to, else the lower end of a target such as "30–60". */
export function holdSeconds(planned: number | null, target: string): number {
  const n = planned ?? Number(/\d+/.exec(target)?.[0] ?? 30);
  return Math.min(600, Math.max(5, Math.round(n) || 30));
}
export type HoldPhase = { phase: "prep" | "hold"; left: number } | { phase: "end" };
/** `start` is when the button was tapped. */
export function holdAt(start: number, seconds: number, now: number): HoldPhase {
  const t = (now - start) / 1000;
  if (t < PREP) return { phase: "prep", left: Math.ceil(PREP - t) };
  return t < PREP + seconds ? { phase: "hold", left: Math.ceil(PREP + seconds - t) } : { phase: "end" };
}
