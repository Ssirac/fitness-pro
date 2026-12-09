import { describe, expect, it } from "vitest";
import { DEFAULT, normalize } from "../lib/state";
import { parseBackup, serialize } from "../lib/backup";
import { bestWeight, lastPerformance } from "../lib/records";
import { iso, mondayOf, weekKey, weekStats, dayStats, slot } from "../lib/progress";
import { PROGRAM } from "../data/program";
import { ALL_EXERCISES, EX_MAP } from "../data/exercises";
import type { AppState } from "../types";

const withLogs = (logs: AppState["logs"]): AppState => ({ ...structuredClone(DEFAULT), logs });

describe("normalize", () => {
  it("returns defaults for garbage", () => {
    expect(normalize(null)).toEqual(DEFAULT);
    expect(normalize("x")).toEqual(DEFAULT);
    expect(normalize([])).toEqual(DEFAULT);
  });
  it("drops invalid values and clamps", () => {
    const s = normalize({ weights: { a: -1, b: 20, c: "x" }, restBy: { a: 2, b: 90 }, schedule: { "9": "mon", "1": "legs" }, prefs: { restSeconds: 5000, theme: "pink" },
      logs: { "bad": {}, "2025-01-06": { "mon:0:bench": { done: true, weight: 50, reps: -3 } } },
      custom: { extra: [{ uid: "u1", exId: "bench", sets: 99, reps: "x".repeat(40) }, { exId: "nouid" }] } });
    expect(s.weights).toEqual({ b: 20 });
    expect(s.restBy).toEqual({ b: 90 });
    expect(Object.keys(s.schedule)).toEqual(["0", "2", "4"]); expect(s.prefs.restSeconds).toBe(60); expect(s.prefs.theme).toBe("dark");
    expect(Object.keys(s.logs)).toEqual(["2025-01-06"]);
    expect(s.logs["2025-01-06"]["mon:0:bench"]).toMatchObject({ done: true, weight: 50, reps: null });
    expect(s.custom.extra).toHaveLength(1);
    expect(s.custom.extra[0].sets).toBe(10); expect(s.custom.extra[0].reps).toHaveLength(14);
  });
});

describe("backup", () => {
  it("round-trips", () => {
    const s = normalize({ weights: { bench: 60 }, body: { "2025-02-01": { weight: 80, waist: 90 } }, prefs: { name: "Test" } });
    expect(parseBackup(serialize(s))).toEqual(s);
  });
  it("rejects foreign files", () => {
    expect(parseBackup("not json")).toBeNull();
    expect(parseBackup(JSON.stringify({ data: {} }))).toBeNull();
    expect(parseBackup(JSON.stringify({ app: "other", data: {} }))).toBeNull();
  });
});

describe("records", () => {
  const s = withLogs({
    "2025-01-06": { "mon:0:bench": { done: true, weight: 60, reps: 10, at: 100 } },
    "2025-01-13": { "mon:0:bench": { done: true, weight: 70, reps: 8, at: 200 }, "wed:1:bench": { done: false, weight: 999, reps: 1 } }
  });
  it("best and last ignore unfinished sets", () => {
    expect(bestWeight(s, "bench")).toBe(70);
    expect(lastPerformance(s, "bench")?.weight).toBe(70);
  });
  it("can skip the current slot", () => {
    expect(bestWeight(s, "bench", "2025-01-13|mon:0:bench")).toBe(60);
    expect(lastPerformance(s, "bench", "2025-01-13|mon:0:bench")?.reps).toBe(10);
  });
  it("does not match exercises with a shared suffix", () => {
    expect(bestWeight(s, "inclinebench")).toBe(0);
  });
});

describe("week math", () => {
  it("weeks start on Monday", () => {
    expect(iso(mondayOf(new Date(2025, 0, 12)))).toBe("2025-01-06"); // Sunday
    expect(iso(mondayOf(new Date(2025, 0, 6)))).toBe("2025-01-06"); // Monday
    expect(weekKey(new Date(2025, 0, 8))).toBe("2025-01-06");
  });
  it("counts completion", () => {
    const d = PROGRAM[0], it0 = d.items[0];
    const s = withLogs({ "2025-01-06": { [slot(d.id, it0.exId, 0)]: { done: true, weight: null, reps: null } } });
    expect(dayStats(s, "2025-01-06", d).done).toBe(1);
    expect(weekStats(s, "2025-01-06").done).toBe(1);
  });
});

describe("data integrity", () => {
  it("program is the user's 3 days, untouched", () => {
    expect(PROGRAM.map(d => d.items.length)).toEqual([9, 8, 11]);
  });
  it("every exercise has two frames, steps and unique id", () => {
    const ids = new Set<string>();
    for (const e of ALL_EXERCISES) {
      expect(ids.has(e.id)).toBe(false); ids.add(e.id);
      expect(e.frames).toHaveLength(2); expect(e.instructions.length).toBeGreaterThan(0);
    }
    PROGRAM.forEach(d => d.items.forEach(i => expect(EX_MAP[i.exId]).toBeDefined()));
  });
});
