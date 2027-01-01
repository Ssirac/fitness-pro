/** The rest timer as it is kept on the device, so a reload or a closed page does not lose it. */
export interface RestState { total: number; /* ms */ end: number | null; /* clock stamp while it runs */ left: number; /* ms while it is on hold */ }
const KEY = "fitnesspro.rest", FRESH = 120_000; // a rest that ended longer ago is no longer news

export type Restored = { total: number; remaining: number; end: number; state: "running" | "held" | "finished" } | null;
export function parseRest(raw: string | null, now: number): Restored {
  try {
    const o = JSON.parse(raw ?? "null") as Partial<RestState> | null;
    const ok = (n: unknown): n is number => typeof n === "number" && isFinite(n) && n >= 0;
    if (!o || !ok(o.total) || o.total < 1000 || o.total > 900_000 || !ok(o.left)) return null;
    if (o.end === null) return o.left > 0 && o.left <= o.total ? { total: o.total, remaining: o.left, end: 0, state: "held" } : null;
    if (!ok(o.end) || o.end - now > 900_000) return null; // the clock was changed
    if (o.end > now) return { total: Math.max(o.total, o.end - now), remaining: o.end - now, end: o.end, state: "running" };
    return now - o.end <= FRESH ? { total: o.total, remaining: 0, end: o.end, state: "finished" } : null;
  } catch { return null; }
}
export const loadRest = (): Restored => { try { return parseRest(localStorage.getItem(KEY), Date.now()); } catch { return null; } };
export function saveRest(s: RestState | null) { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* the timer still works until the page is closed */ } }
