import type { AppState, Pause } from "../types";
import { addDays, trainingDays } from "./days";
import { iso } from "./progress";

export const WHY: Record<Pause["why"], string> = { sick: "Xəstəlik", trip: "Məzuniyyət", other: "Başqa səbəb" };
export interface Span extends Pause { from: string; /* last paused day; null while the pause is still open */ to: string | null; }

/** Pauses, newest first. One without an end date lasts until the first workout after its start. */
export function pauses(s: AppState): Span[] {
  const list = Object.entries(s.pauses);
  if (!list.length) return [];
  const days = trainingDays(s);
  return list.map(([from, p]) => {
    const back = p.to ? null : days.find(d => d > from);
    return { ...p, from, to: p.to ?? (back ? addDays(back, -1) : null) };
  }).sort((a, b) => b.from.localeCompare(a.from));
}
export const activePause = (s: AppState, now = new Date()): Span | null => { const d = iso(now); return pauses(s).find(p => p.from <= d && (p.to === null || p.to >= d)) ?? null; };

/** Every paused calendar day up to today. */
export function pausedDays(s: AppState, now = new Date(), why?: Pause["why"]): Set<string> {
  const out = new Set<string>(), today = iso(now);
  for (const p of pauses(s)) {
    if (why && p.why !== why) continue;
    const end = p.to && p.to < today ? p.to : today;
    for (let d = p.from, n = 0; d <= end && n < 400; d = addDays(d, 1), n++) out.add(d);
  }
  return out;
}

/** The pause after "Qayıtdım": it ended yesterday. Null when it only started today, so nothing is left of it. */
export const ended = (p: Span, now = new Date()): Pause | null => { const y = addDays(iso(now), -1); return y < p.from ? null : { why: p.why, to: y }; };
