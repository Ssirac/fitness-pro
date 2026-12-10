import { describe, expect, it } from "vitest";
import { mergeStates } from "../lib/merge";
import { DEFAULT, normalize } from "../lib/state";
import type { AppState, Log } from "../types";

const st = (p: Partial<AppState>): AppState => normalize({ ...structuredClone(DEFAULT), ...p });
const log = (weight: number, at: number): Log => ({ done: true, weight, reps: 10, at });
const item = (uid: string) => ({ uid, exId: "squat", sets: 3, reps: "10", section: "main" as const });

describe("main-program supersets", () => {
  it("survive a reload", () => { expect(st({ mainSS: { fri: { "0": "a", "1": "a" } } }).mainSS.fri).toEqual({ "0": "a", "1": "a" }); });
});

describe("mergeStates", () => {
  it("gives an empty new device the cloud copy", () => {
    const cloud = st({ schedule: { "1": "mon", "3": "fri" }, favs: ["squat"], prefs: { ...DEFAULT.prefs, name: "A" } });
    const m = mergeStates(null, st({}), cloud);
    expect(m.schedule).toEqual({ "1": "mon", "3": "fri" });
    expect(m.favs).toEqual(["squat"]);
    expect(m.prefs.name).toBe("A");
  });
  it("keeps logs from both devices on first sign-in", () => {
    const m = mergeStates(null, st({ logs: { "2026-12-07": { a: log(40, 2) } } }), st({ logs: { "2026-12-07": { b: log(50, 1) } } }));
    expect(Object.keys(m.logs["2026-12-07"]).sort()).toEqual(["a", "b"]);
  });
  it("takes the newest log for the same exercise", () => {
    const base = st({ logs: { "2026-12-07": { a: log(40, 1) } } });
    const m = mergeStates(base, st({ logs: { "2026-12-07": { a: log(45, 2) } } }), st({ logs: { "2026-12-07": { a: log(50, 3) } } }));
    expect(m.logs["2026-12-07"].a.weight).toBe(50);
  });
  it("does not bring back what was removed", () => {
    const base = st({ favs: ["a", "b"], custom: { mon: [item("1"), item("2")] } });
    const m = mergeStates(base, st({ favs: ["a"], custom: { mon: [item("2")] } }), base);
    expect(m.favs).toEqual(["a"]);
    expect(m.custom.mon.map(i => i.uid)).toEqual(["2"]);
  });
  it("combines a removal on one device with an addition on the other", () => {
    const base = st({ favs: ["a", "b"] });
    expect(mergeStates(base, st({ favs: ["b"] }), st({ favs: ["a", "b", "c"] })).favs).toEqual(["b", "c"]);
  });
});
