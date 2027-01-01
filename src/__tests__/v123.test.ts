// @ts-expect-error the app has no Node types; only this test reads a file
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { AppState, Gym, Log, SetEntry } from "../types";
import { EX_MAP } from "../data/exercises";
import { advise, lighter } from "../lib/advice";
import { plates } from "../lib/calc";
import { addDays } from "../lib/days";
import { layoff, span } from "../lib/layoff";
import { moved, startOf } from "../lib/load";
import { mergeStates } from "../lib/merge";
import { dayStreak, longestWeeks } from "../lib/motivation";
import { activePause, ended, pausedDays, pauses } from "../lib/pause";
import { iso, mondayOf } from "../lib/progress";
import { entries, type Perf } from "../lib/records";
import { parseRest } from "../lib/resttime";
import { DEFAULT, normalize } from "../lib/state";
import { weekStreak } from "../lib/streak";
import { reducer } from "../store";

const ex = (id: string) => EX_MAP[id];
const at = (d: string) => { const [y, m, x] = d.split("-").map(Number); return new Date(y, m - 1, x, 18).getTime(); };
const set = (w: number, r: number, e?: 1 | 2 | 3): SetEntry => ({ w, r, done: true, ...(e ? { e } : {}) });
const train = (list: [string, string, SetEntry[]][], more: Partial<AppState> = {}): AppState => {
  const s: AppState = { ...structuredClone(DEFAULT), ...more };
  list.forEach(([d, id, detail], i) => { const wk = iso(mondayOf(new Date(at(d)))); (s.logs[wk] ??= {})[`extra:u${i}:${id}`] = { done: true, weight: detail[0].w, reps: detail[0].r, at: at(d), sets: detail.length, detail } satisfies Log; });
  return s;
};
const perf = (w: number, r: number, e?: 1 | 2 | 3): Perf => ({ weight: w, reps: r, minReps: r, wk: "2026-12-07", at: 1, sets: [set(w, r, e), set(w, r, e)] });
const s10 = [set(40, 10), set(40, 10)];

describe("fasilədən sonra qayıdış", () => {
  it("counts only breaks from all training", () => {
    const now = at("2027-01-01");
    expect(layoff(train([["2026-12-25", "bench", s10]]), at("2026-12-25"), now)).toBeNull();
    expect(layoff(train([["2026-12-10", "bench", s10]]), at("2026-12-10"), now)).toEqual({ days: 22, cut: .1 });
    // squat was skipped for a month while training went on
    expect(layoff(train([["2026-12-01", "squat", s10], ["2026-12-11", "bench", s10], ["2026-12-22", "bench", s10]]), at("2026-12-01"), now)).toBeNull();
    // second workout after the break: the squat itself has not been done since
    expect(layoff(train([["2026-11-10", "squat", s10], ["2026-12-30", "bench", s10]]), at("2026-11-10"), now)).toEqual({ days: 50, cut: .2 });
    expect(layoff(train([["2026-09-10", "squat", s10]]), at("2026-09-10"), now)!.cut).toBe(.3);
  });
  it("an illness counts from one week", () => {
    const list: [string, string, SetEntry[]][] = [["2026-12-22", "bench", s10]], now = at("2027-01-01");
    expect(layoff(train(list), at("2026-12-22"), now)).toBeNull();
    expect(layoff(train(list, { pauses: { "2026-12-24": { why: "sick", to: "2026-12-29" } } }), at("2026-12-22"), now)).toEqual({ days: 10, cut: .1 });
    expect(layoff(train(list, { pauses: { "2026-12-24": { why: "trip", to: "2026-12-29" } } }), at("2026-12-22"), now)).toBeNull();
  });
  it("suggests a lighter, loadable weight and says why", () => {
    const a = advise(ex("bench"), perf(60, 12, 1), "8–12", { away: { days: 22, cut: .1 } })!;
    expect([a.kind, a.weight]).toEqual(["back", 55]); expect(a.text).toContain("3 həftə məşq etməmisən");
    expect(advise(ex("lateral"), perf(6, 12), "8–12", { away: { days: 30, cut: .2 } })!.weight).toBe(5);
    expect(advise(ex("latpull"), perf(10, 12), "8–12", { away: { days: 20, cut: .1 } })!.weight).toBe(7.5);
    expect(advise(ex("bench"), perf(20, 12), "8–12", { away: { days: 20, cut: .1 } })!).toMatchObject({ kind: "back", weight: 20 }); // never below the bar
    expect(advise(ex("assistpull"), perf(30, 12), "8–12", { away: { days: 20, cut: .1 } })!.weight).toBe(35);
    for (const w of [20, 40, 60, 80, 120]) for (const cut of [.1, .2, .3]) { const n = lighter(ex("bench"), w, w * (1 - cut)); expect(n).toBeLessThanOrEqual(w); expect(n).toBeGreaterThanOrEqual(w * (1 - cut) - 5); }
  });
  it("leads back to the old weight", () => {
    const go = (w: number, r: number, before: number, e?: 1 | 2 | 3) => { const a = advise(ex("bench"), perf(w, r, e), "8–12", { before }); return a && [a.kind, a.weight]; };
    expect(go(55, 9, 60)).toEqual(["up", 60]);
    expect(go(70, 9, 100)).toEqual(["up", 85]);
    expect(go(55, 9, 60, 3)).toEqual(["same", 55]);
    expect(go(55, 6, 60)).toBeNull();
    expect(go(60, 9, 55)).toBeNull();
  });
  it("names the time", () => { expect([10, 14, 22, 59, 75].map(span)).toEqual(["10 gün", "2 həftə", "3 həftə", "8 həftə", "2 ay"]); });
});

describe("zalın çəkiləri", () => {
  const gym: Gym = { plates: [5, 10, 20], bells: [2, 4, 6, 8, 10, 14], stack: 7, steps: { latpull: 5 } };
  it("moves only between weights that exist", () => {
    expect([moved(ex("lateral"), 6, 1, gym), moved(ex("lateral"), 7, 1, gym), moved(ex("lateral"), 10, 1, gym), moved(ex("lateral"), 14, 1, gym), moved(ex("lateral"), 10, -1, gym), moved(ex("lateral"), 2, -1, gym)]).toEqual([8, 8, 14, 14, 8, 0]);
    expect([moved(ex("bench"), 40, 1, gym), moved(ex("bench"), 42.5, 1, gym), moved(ex("bench"), 50, -1, gym), moved(ex("bench"), 30, -1, gym), moved(ex("bench"), 25, -1, gym)]).toEqual([50, 50, 40, 20, 20]);
    expect([moved(ex("legpress"), 70, 1, gym), moved(ex("latpull"), 40, -1, gym)]).toEqual([77, 35]);
    expect([startOf(ex("lateral"), gym), startOf(ex("lateral")), startOf(ex("bench"), gym)]).toEqual([4, 5, 20]);
    expect(moved(ex("farmer"), 20, 1, gym)).toBe(/qantel/i.test(ex("farmer").equipment) ? 20 : 22.5);
  });
  it("every suggested barbell weight can really be loaded", () => {
    for (const sizes of [[20], [15, 25], [2.5, 20], [1.25, 5, 15], [.5, 10]]) for (const dir of [1, -1] as const) for (let w = 20; w <= 200; w += 2.5) {
      const n = moved(ex("squat"), w, dir, { plates: sizes });
      if (n !== w && n >= 20) expect(plates(n, 20, sizes).rest, `${sizes} ${w}→${n}`).toBe(0);
    }
  });
  it("finds combinations a simple largest-first count misses", () => {
    expect(plates(80, 20, [25, 20, 15])).toEqual({ side: [15, 15], rest: 0 });
    expect(plates(42.5, 20, [10, 5])).toEqual({ side: [10], rest: 2.5 });
    expect(plates(100)).toEqual({ side: [25, 15], rest: 0 });
  });
  it("advice says so when nothing heavier is there", () => {
    expect(advise(ex("lateral"), perf(14, 12), "8–12", { gym })).toMatchObject({ kind: "same", weight: 14 });
    expect(advise(ex("lateral"), perf(10, 12), "8–12", { gym })!.weight).toBe(14);
  });
  it("is saved, cleaned and optional", () => {
    const s = normalize({ prefs: { gym: { plates: [20, "x", -5, 20, 5], bells: [], stack: 900, steps: { latpull: 5, bad: "1" } } } });
    expect(s.prefs.gym).toEqual({ plates: [5, 20], steps: { latpull: 5 } });
    expect("gym" in normalize({ prefs: { gym: { bells: "no" } } }).prefs).toBe(false);
    expect(normalize(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});

describe("fasilə", () => {
  const list = (ds: string[]): [string, string, SetEntry[]][] => ds.map(d => [d, "bench", s10]);
  const before = list(["2026-12-02", "2026-12-04", "2026-12-07", "2026-12-09"]), now = new Date(at("2026-12-30"));
  it("keeps both streaks over a marked illness, and not without it", () => {
    const days = [...before, ...list(["2026-12-28", "2026-12-30"])];
    const a = train(days), b = train(days, { pauses: { "2026-12-11": { why: "sick", to: "2026-12-27" } } });
    expect([weekStreak(a, now), dayStreak(a, now, 4)]).toEqual([1, 2]);
    expect([weekStreak(b, now), dayStreak(b, now, 4)]).toEqual([3, 6]);
    expect([longestWeeks(a), longestWeeks(b)]).toEqual([2, 3]);
  });
  it("holds the streak while the pause is running", () => {
    const s = train(before, { pauses: { "2026-12-11": { why: "trip", to: null } } });
    expect(activePause(s, now)).toMatchObject({ from: "2026-12-11", to: null });
    expect([weekStreak(s, now), dayStreak(s, now, 4)]).toEqual([2, 4]);
    expect(dayStreak(train(before), now, 4)).toBe(0);
  });
  it("an open pause ends with the first workout; a fixed one stays", () => {
    const s = train([...before, ...list(["2026-12-20"])], { pauses: { "2026-12-11": { why: "sick", to: null }, "2026-12-29": { why: "trip", to: "2027-01-05" } } });
    expect(pauses(s).map(p => [p.from, p.to])).toEqual([["2026-12-29", "2027-01-05"], ["2026-12-11", "2026-12-19"]]);
    expect(pausedDays(s, now).size).toBe(9 + 2);
  });
  it("ends yesterday, or disappears when it began today", () => {
    expect(ended({ from: "2026-12-11", to: null, why: "sick" }, now)).toEqual({ why: "sick", to: "2026-12-29" });
    expect(ended({ from: "2026-12-30", to: null, why: "sick" }, now)).toBeNull();
  });
  it("is saved, cleaned and merged", () => {
    const s = normalize({ pauses: { "2026-12-11": { why: "sick", to: "2026-12-01" }, bad: { why: "sick", to: null }, "2026-12-20": { why: "zzz", to: "2026-12-21" } } });
    expect(s.pauses).toEqual({ "2026-12-11": { why: "sick", to: null }, "2026-12-20": { why: "other", to: "2026-12-21" } });
    const base = structuredClone(DEFAULT), one = reducer(base, { t: "setPause", from: "2026-12-11", pause: { why: "sick", to: null } });
    expect(mergeStates(base, one, train(before)).pauses).toEqual(one.pauses);
    expect(reducer(one, { t: "setPause", from: "2026-12-11", pause: null }).pauses).toEqual({});
    expect(normalize({}).pauses).toEqual({});
  });
  it("counts days across month and clock changes", () => { expect([addDays("2026-12-31", 1), addDays("2027-03-28", 1), addDays("2027-03-01", -1)]).toEqual(["2027-01-01", "2027-03-29", "2027-02-28"]); });
});

describe("istirahət taymeri", () => {
  const N = 1_800_000_000_000, raw = (o: unknown) => JSON.stringify(o);
  it("continues after a reload", () => {
    expect(parseRest(raw({ total: 60000, end: N + 20000, left: 60000 }), N)).toEqual({ total: 60000, remaining: 20000, end: N + 20000, state: "running" });
    expect(parseRest(raw({ total: 60000, end: null, left: 30000 }), N)).toMatchObject({ remaining: 30000, state: "held" });
    expect(parseRest(raw({ total: 60000, end: N - 5000, left: 0 }), N)).toMatchObject({ remaining: 0, state: "finished" });
    expect([raw({ total: 60000, end: N - 500000, left: 0 }), raw({ total: 60000, end: N + 9e9, left: 0 }), "{", null, raw({ total: "x", end: N, left: 1 })].map(r => parseRest(r, N))).toEqual([null, null, null, null, null]);
  });

  /** Runs the real service worker file with stand-ins for the browser. */
  const worker = (visible: () => boolean) => {
    const on: Record<string, (e: unknown) => void> = {}, shown: string[] = [], close = vi.fn(), focus = vi.fn(), waits: Promise<unknown>[] = [];
    const self = {
      addEventListener: (k: string, f: (e: unknown) => void) => { on[k] = f; }, skipWaiting() {},
      clients: { claim() {}, matchAll: async () => [{ visibilityState: visible() ? "visible" : "hidden", focus }], openWindow: vi.fn() },
      registration: { showNotification: async (t: string) => { shown.push(t); }, getNotifications: async () => shown.map(() => ({ close })) }
    };
    new Function("self", "caches", "location", readFileSync("public/sw.js", "utf8"))(self, {}, { origin: "x" });
    return { shown, close, focus, waits, tell: (data: unknown) => on.message({ data, waitUntil: (p: Promise<unknown>) => waits.push(p) }), click: () => on.notificationclick({ notification: { close }, waitUntil: (p: Promise<unknown>) => waits.push(p) }) };
  };
  it("the service worker shows one message at the end, only in the background", async () => {
    vi.useFakeTimers();
    try {
      let front = false; const w = worker(() => front), go = (ms: number) => vi.advanceTimersByTimeAsync(ms);
      const end = Date.now() + 60000;
      w.tell({ type: "rest", end, sound: true }); await go(59000); expect(w.shown).toHaveLength(0);
      await go(1500); expect(w.shown).toEqual(["İstirahət bitdi"]);
      w.tell({ type: "rest-over", end, sound: true }); await go(10); expect(w.shown).toHaveLength(1); // the page woke up later
      w.click(); await go(10); expect(w.focus).toHaveBeenCalled();
      front = true; w.tell({ type: "rest", end: Date.now() + 1000, sound: true }); await go(2000); expect(w.shown).toHaveLength(1);
      front = false; w.tell({ type: "rest", end: Date.now() + 1000, sound: true }); w.tell({ type: "rest-stop" }); await go(2000); expect(w.shown).toHaveLength(1);
      w.tell({ type: "rest", end: Date.now() + 1000 }); w.tell({ type: "rest", end: Date.now() + 5000 }); await go(3000); expect(w.shown).toHaveLength(1); await go(3000); expect(w.shown).toHaveLength(2);
      await Promise.all(w.waits); // every event is let go, nothing keeps the worker alive
    } finally { vi.useRealTimers(); }
  });
});

it("old saved data opens unchanged", () => {
  const s = train([["2026-12-02", "bench", s10]]); const old = JSON.parse(JSON.stringify(s)); delete old.pauses;
  expect(normalize(old)).toEqual(s);
  expect(entries(normalize(old), "bench")).toHaveLength(1);
});
