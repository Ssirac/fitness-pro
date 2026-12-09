import { describe, expect, it } from "vitest";
import { weekVolume } from "../lib/progress";
import { lastPerformance } from "../lib/records";
import { logVolume, topReps, updateSet } from "../lib/sets";
import { normalize } from "../lib/state";
import type { Log } from "../types";

const empty: Log = { done: false, weight: null, reps: null };

describe("set by set logging", () => {
  it("completes the exercise only when every set is done and keeps the heaviest set", () => {
    const a = { ...empty, ...updateSet(empty, 0, { w: 40, r: 10, done: true }, 2, 1000) };
    expect(a.done).toBe(false);
    const b = { ...a, ...updateSet(a, 1, { w: 45, r: 8, done: true }, 2, 2000) };
    expect(b).toMatchObject({ done: true, weight: 45, reps: 8, at: 2000, sets: 2 });
    expect(logVolume(b, 3)).toBe(760);
  });
  it("feeds volume and the weakest set into statistics", () => {
    const s = normalize({ logs: { "2026-12-07": { "mon:1:bench": { done: true, weight: 60, reps: 10, detail: [{ w: 60, r: 10, done: true }, { w: 60, r: 7, done: true }] } } } });
    expect(weekVolume(s, "2026-12-07")).toBe(1020);
    expect(lastPerformance(s, "bench")?.minReps).toBe(7);
  });
  it("reads the upper end of a rep target", () => {
    expect([topReps("8–12"), topReps("15"), topReps("30–60 san"), topReps("20 dəq")]).toEqual([12, 15, null, null]);
  });
});
