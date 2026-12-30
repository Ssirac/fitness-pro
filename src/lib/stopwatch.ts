/** Workout stopwatch. Time is derived from clock stamps, so it stays right while the screen is off or the page is closed. */
export interface Watch { day: string; /* name of the workout it was started for */ since: number | null; /* running since */ acc: number; /* ms before that */ }
export const IDLE: Watch = { day: "", since: null, acc: 0 };
const KEY = "fitnesspro.watch", LIMIT = 4 * 3600_000; // longer than any workout: it was forgotten

export const elapsed = (w: Watch, now: number) => Math.max(0, w.acc + (w.since === null ? 0 : now - w.since));
export const begin = (w: Watch, day: string, now: number): Watch => (w.since !== null ? w : { day: w.acc ? w.day : day, since: now, acc: w.acc });
export const pause = (w: Watch, now: number): Watch => ({ ...w, since: null, acc: elapsed(w, now) });
export const clock = (ms: number) => { const s = Math.floor(ms / 1000), p = (n: number) => String(n).padStart(2, "0"); return `${s >= 3600 ? Math.floor(s / 3600) + ":" : ""}${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };

/** Reads the saved watch; anything broken, or left running for hours, starts from zero. */
export function parse(raw: string | null, now: number): Watch {
  try {
    const o = JSON.parse(raw ?? "null") as Partial<Watch> | null;
    const ok = (n: unknown): n is number => typeof n === "number" && isFinite(n) && n >= 0;
    if (!o || typeof o.day !== "string" || !ok(o.acc) || !(o.since === null || (ok(o.since) && o.since <= now))) return IDLE;
    const w: Watch = { day: o.day.slice(0, 60), since: o.since, acc: o.acc };
    return elapsed(w, now) > LIMIT ? IDLE : w;
  } catch { return IDLE; }
}
export const load = () => { try { return parse(localStorage.getItem(KEY), Date.now()); } catch { return IDLE; } };
export const store = (w: Watch) => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* private mode: the watch works until the page is closed */ } };
