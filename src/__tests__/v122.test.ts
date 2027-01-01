import { describe, expect, it } from "vitest";
import type { AppState, Log, PlanItem, SetEntry } from "../types";
import { EX_MAP } from "../data/exercises";
import { advise } from "../lib/advice";
import { loadOf, moved, stepOf } from "../lib/load";
import { mergeStates } from "../lib/merge";
import { recordCount } from "../lib/motivation";
import { pastKeys, pastPlan, pastTime, pastTotals } from "../lib/past";
import { bestPair, fit, sortPhotos, type Photo } from "../lib/photos";
import { history } from "../lib/progress";
import { bestWeight, type Perf } from "../lib/records";
import { lowReps, updateSet } from "../lib/sets";
import { DEFAULT, normalize } from "../lib/state";
import { reducer } from "../store";
import { itemsBack, logsBack } from "../undo";

const set = (w: number, r: number, e?: 1 | 2 | 3): SetEntry => ({ w, r, done: true, ...(e ? { e } : {}) });
const perf = (sets: SetEntry[]): Perf => ({ weight: Math.max(...sets.map(s => s.w!)), reps: sets[0].r, minReps: Math.min(...sets.map(s => s.r!)), wk: "2026-12-28", at: 1, sets });
const ex = (id: string) => EX_MAP[id];
const fresh = (): AppState => structuredClone(DEFAULT);

describe("çəki addımı", () => {
  it("knows how each exercise of the program is loaded", () => {
    expect(["bench", "barincline", "ezcurl", "incdb", "lateral", "latpull", "pushdown", "legpress", "assistpull", "plank", "revcrunch", "dlchain", "farmer"].map(i => loadOf(ex(i))))
      .toEqual(["bar", "bar", "ez", "dumbbell", "dumbbell", "stack", "stack", "stack", "assist", "body", "body", "stack", "dumbbell"]);
  });
  it("uses small steps for light weights and comes back the same way", () => {
    expect(moved(ex("lateral"), 6, 1)).toBe(7);
    expect(moved(ex("lateral"), 10, -1)).toBe(9);
    expect(moved(ex("incdb"), 10, 1)).toBe(12.5);
    expect(moved(ex("legpress"), 40, 1)).toBe(45);
    expect(moved(ex("legpress"), 40, -1)).toBe(37.5);
    expect(moved(ex("bench"), 1, -1)).toBe(0);
    expect(stepOf(ex("squat"), 80)).toBe(5);
    for (const id of ["bench", "lateral", "legpress", "squat"]) for (const w of [6, 10, 20, 40, 60, 80]) expect(moved(ex(id), moved(ex(id), w, 1), -1), `${id} ${w}`).toBe(w);
  });
});

describe("növbəti çəki", () => {
  const kind = (id: string, sets: SetEntry[], target = "8–12") => { const a = advise(ex(id), perf(sets), target); return a && [a.kind, a.weight]; };
  it("goes up after the top of the range, by the size that fits the exercise", () => {
    expect(kind("bench", [set(40, 12), set(40, 12)])).toEqual(["up", 42.5]);
    expect(kind("lateral", [set(6, 12), set(6, 12)])).toEqual(["up", 7]);
    expect(kind("bench", [set(60, 12, 1), set(60, 12, 1)])).toEqual(["up", 65]); // easy: two steps, still under 10%
    expect(kind("bench", [set(20, 12, 1), set(20, 12, 1)])).toEqual(["up", 22.5]); // two steps would be 25%
  });
  it("waits after a hard top set, and goes down when the range was missed and it was hard", () => {
    expect(kind("bench", [set(40, 12, 2), set(40, 12, 3)])).toEqual(["same", 40]);
    expect(kind("bench", [set(40, 7, 3), set(40, 6, 3)])).toEqual(["down", 37.5]);
    expect(kind("bench", [set(40, 10, 2), set(40, 9, 2)])).toEqual(["same", 40]);
  });
  it("stays silent without a reason, and is turned round for machine help", () => {
    expect(kind("bench", [set(40, 10), set(40, 9)])).toBeNull();
    expect(advise(ex("bench"), perf([set(40, 7, 3), set(40, 0, 3)]), "8–12")!.kind).toBe("same");
    expect(advise(ex("bench"), null, "8–12")).toBeNull();
    expect(kind("plank", [set(5, 30, 1)], "30 san")).toBeNull();
    expect(kind("assistpull", [set(30, 12), set(30, 12)])).toEqual(["up", 25]);
    expect(kind("assistpull", [set(5, 12), set(5, 12)])).toEqual(["up", 0]);
    expect(kind("assistpull", [set(30, 5, 3), set(30, 5, 3)])).toEqual(["down", 35]);
    expect([lowReps("8–12"), lowReps("10"), lowReps("30 san")]).toEqual([8, 10, null]);
  });
});

const T = new Date(2026, 11, 21, 18, 0).getTime(), WK = "2026-12-21"; // a Monday
const log = (detail: SetEntry[], at = T): Log => ({ done: true, weight: detail[0].w, reps: detail[0].r, at, from: at - 300000, sets: detail.length, detail });
const withPast = (): AppState => {
  const s = fresh();
  s.logs[WK] = { "mon:1:bench": log([set(40, 10), set(40, 10), set(40, 10)]), "mon:4:lateral": log([set(6, 15), set(6, 15), set(6, 15)], T + 1200000), "extra:u1:dbcurl": log([set(10, 10)]), "extra:u2:hammer": log([set(10, 10)], T + 86400000) };
  return s;
};
describe("keçmiş məşq", () => {
  it("lists the sets of one workout only, extra work by its day", () => {
    const s = withPast(), h = history(s), mon = h.find(x => x.day.id === "mon")!, extra = h.filter(x => x.day.id === "extra");
    expect(pastKeys(s, mon)).toEqual(["mon:1:bench", "mon:4:lateral"]);
    expect(extra.map(x => pastKeys(s, x)).sort()).toEqual([["extra:u1:dbcurl"], ["extra:u2:hammer"]]);
    expect(pastPlan(mon, "mon:1:bench", s.logs[WK]["mon:1:bench"])).toEqual({ count: 3, reps: "8–10" });
    expect(pastTotals(mon, pastKeys(s, mon).map(k => [k, s.logs[WK][k]]))).toEqual({ sets: 6, volume: 1470, minutes: 25 });
  });
  it("corrects a number without moving the workout to today", () => {
    let s = withPast();
    const mon = history(s).find(x => x.day.id === "mon")!, l = s.logs[WK]["mon:1:bench"];
    expect(bestWeight(s, "bench")).toBe(40);
    s = reducer(s, { t: "patchLog", wk: WK, key: "mon:1:bench", patch: updateSet(l, 1, { w: 50 }, 3, pastTime(mon, l)) });
    expect(s.logs[WK]["mon:1:bench"]).toMatchObject({ at: T, weight: 50, done: true });
    expect(bestWeight(s, "bench")).toBe(50);
    expect(updateSet(l, 1, { e: 3 }, 3, T + 9e9).at).toBe(T);
    // a forgotten set: unticked and ticked again, still that day
    const off = { ...l, ...updateSet(l, 2, { done: false }, 3, pastTime(mon, l)) };
    expect(off.done).toBe(false);
    expect(updateSet(off, 2, { done: true }, 3, pastTime(mon, off))).toMatchObject({ done: true, at: T });
  });
  it("a correction reaches the other device although its time did not change", () => {
    const base = withPast(), l = base.logs[WK]["mon:1:bench"];
    const fixed = reducer(base, { t: "patchLog", wk: WK, key: "mon:1:bench", patch: updateSet(l, 0, { w: 45 }, 3, T) });
    expect(mergeStates(base, base, fixed).logs[WK]["mon:1:bench"].detail![0].w).toBe(45);
    expect(mergeStates(base, fixed, base).logs[WK]["mon:1:bench"].detail![0].w).toBe(45);
  });
  it("machine help never counts as a record", () => {
    const s = fresh();
    s.logs["2026-12-14"] = { "c4:a:assistpull": log([set(20, 10)], T - 7 * 86400000) };
    s.logs[WK] = { "c4:a:assistpull": log([set(40, 10)]) };
    expect([bestWeight(s, "assistpull"), recordCount(s)]).toEqual([0, 0]);
  });
  it("keeps the effort in saved data and drops nonsense", () => {
    const s = withPast(); s.logs[WK]["mon:1:bench"].detail![0].e = 3; (s.logs[WK]["mon:1:bench"].detail![1] as { e?: unknown }).e = 9;
    const d = normalize(JSON.parse(JSON.stringify(s))).logs[WK]["mon:1:bench"].detail!;
    expect(d[0].e).toBe(3); expect("e" in d[1]).toBe(false);
  });
});

describe("geri al", () => {
  const it_ = (uid: string, ss?: string): PlanItem => ({ uid, exId: "bench", sets: 2, reps: "10", section: "main", ...(ss ? { ss } : {}) });
  it("puts a removed exercise back in its place with its superset, keeping what was added since", () => {
    let s = fresh(); s.custom.extra = [it_("a"), it_("b", "x"), it_("c", "x")];
    const back = itemsBack(s, "extra", s.custom.extra.filter(i => i.uid !== "b"));
    s = reducer(s, { t: "removeItem", dayId: "extra", uid: "b" });
    expect(s.custom.extra.map(i => i.ss)).toEqual([undefined, undefined]);
    s = reducer(reducer(s, { t: "addItem", dayId: "extra", item: it_("d") }), back);
    expect(s.custom.extra.map(i => i.uid + (i.ss ?? ""))).toEqual(["a", "bx", "cx", "d"]);
  });
  it("undoes a replaced list completely", () => {
    let s = fresh(); s.custom.extra = [it_("a")];
    const next = [it_("n1"), it_("n2")], back = itemsBack(s, "extra", next);
    s = reducer(reducer(s, { t: "setItems", dayId: "extra", items: next }), back);
    expect(s.custom.extra.map(i => i.uid)).toEqual(["a"]);
  });
  it("brings logs back exactly, for a day or the whole week", () => {
    const s = withPast(), back = logsBack(s, WK);
    expect(reducer(reducer(s, { t: "resetWeek", wk: WK }), back).logs).toEqual(s.logs);
    const day = logsBack(s, WK, ["mon:1:bench", "mon:2:cablefly"]);
    const cleared = ["mon:1:bench", "mon:2:cablefly"].reduce((x, key) => reducer(x, { t: "patchLog", wk: WK, key, patch: { done: false, detail: undefined } }), s);
    expect(reducer(cleared, day).logs).toEqual(s.logs);
  });
});

describe("şəkillər", () => {
  const ph = (id: string, date: string, pose: Photo["pose"] = "front", at = 0): Photo => ({ id, date, pose, at, blob: new Blob() });
  it("shrinks to fit and never enlarges", () => { expect([fit(4000, 3000), fit(3000, 4000), fit(600, 800)]).toEqual([[1280, 960], [960, 1280], [600, 800]]); });
  it("compares the same pose over the longest time", () => {
    const l = [ph("c", "2027-01-20"), ph("a", "2026-12-01"), ph("s1", "2026-10-01", "side"), ph("b", "2027-01-01")];
    expect(sortPhotos(l).map(p => p.id)).toEqual(["s1", "a", "b", "c"]);
    expect(bestPair(l)!.map(p => p.id)).toEqual(["a", "c"]);
    expect(bestPair([ph("a", "2026-12-01"), ph("s", "2026-12-02", "side")])).toBeNull();
  });
});
