import { afterEach, describe, expect, it } from "vitest";
import { ANIMS } from "../data/anims";
import { EX_MAP, SHOWN } from "../data/exercises";
import { BASE, customActive, PROGRAM, syncProgram } from "../data/program";
import { READY, readyActive, readyPlan } from "../data/ready";
import { dayMuscles } from "../lib/muscleDays";
import { DEFAULT, normalize } from "../lib/state";
import { begin, clock, elapsed, IDLE, parse, pause } from "../lib/stopwatch";
import { keptWeek } from "../lib/weekly";
import { reducer } from "../store";
import type { AppState } from "../types";

const fresh = () => structuredClone(DEFAULT) as AppState;
const on = (s: AppState, id = "g1") => reducer(s, { t: "applyPlan", ...readyPlan(), prefs: { weekGoal: undefined }, keep: keptWeek(s, id) });
const sync = (s: AppState) => syncProgram(s.custom, s.schedule, s.program);
afterEach(() => sync(fresh()));

describe("hazır 3 günlük proqram", () => {
  it("is exactly the requested week", () => {
    expect(READY.days.map(d => [d.weekday, d.items.map(i => `${EX_MAP[i.exId].name} ${i.sets}×${i.reps}`)])).toEqual([
      [0, ["Bench Press 2×8–12", "Incline Dumbbell Press 2×8–12", "Shoulder Press 2×10–12", "Dumbbell Lateral Raise 2×12–15", "Triceps Pushdown 2×10–12", "Overhead Cable Triceps Extension 2×10–12", "Plank 2×30 san", "Reverse Crunch 2×10–12"]],
      [2, ["Lat Pulldown 2×10–12", "Seated Cable Row 2×10–12", "Chest Supported Row 2×10–12", "Face Pull 2×12–15", "Dumbbell Biceps Curl 2×10–12", "Hammer Curl 2×10–12", "Dead Bug 2×10", "Plank 2×30 san"]],
      [4, ["Incline Barbell Press 2×8–12", "Cable Chest Fly 2×10–12", "Assisted Pull-Up 2×8–12", "Seated Cable Row 2×10–12", "Dumbbell Lateral Raise 2×12–15", "Dumbbell Biceps Curl 2×10–12", "Triceps Pushdown 2×10–12", "Leg Press 2×10–12", "Leg Curl 2×10–12", "Reverse Crunch 2×10–12"]]
    ]);
  });
  it("has an animation for every exercise and offers the new one in the lists", () => {
    for (const i of READY.days.flatMap(d => d.items)) expect(ANIMS[i.exId], i.exId).toBeDefined();
    expect(SHOWN.some(e => e.id === "assistpull")).toBe(true);
  });
  it("becomes the active week, on three days only, and survives saving", () => {
    const s = normalize(JSON.parse(JSON.stringify(on(fresh()))));
    sync(s);
    expect(customActive()).toBe(true);
    expect(PROGRAM.map(d => d.weekday)).toEqual([0, 2, 4]);
    expect(PROGRAM.map(d => d.items.length)).toEqual([8, 8, 10]);
    expect(readyActive(s)).toBe(true);
    expect(readyActive(reducer(s, { t: "removeItem", dayId: "c0", uid: "r0-1" }))).toBe(false);
    expect(readyActive(fresh())).toBe(false);
  });
  it("keeps records and saves the older self-built week once, even a switched-off one", () => {
    const s = fresh();
    s.logs = { "2026-12-28": { "mon:0:incdb": { done: true, weight: 20, reps: 10 } } };
    s.custom = { c1: [{ uid: "a", exId: "squat", sets: 3, reps: "10", section: "main" }], extra: [{ uid: "b", exId: "calf", sets: 3, reps: "10", section: "main" }] };
    const a = on(s);
    expect(a.logs).toEqual(s.logs);
    expect(a.custom.extra).toEqual(s.custom.extra);
    expect(a.custom.c1).toBeUndefined();
    expect(a.programs.g1.days[0].items[0].exId).toBe("squat");
    expect(BASE[0].items).toHaveLength(9);
    const b = on({ ...a, custom: s.custom, program: null }, "g2");
    expect(Object.keys(b.programs)).toEqual(["g1"]);
    expect(keptWeek(fresh(), "g")).toBeUndefined();
  });
  it("names the muscles of each day", () => {
    const names = READY.days.map(d => dayMuscles(d).map(m => m.group).sort());
    expect(names[0]).toEqual(["Qarın", "Sinə", "Triceps", "Çiyin"]);
    expect(names[1]).toEqual(["Biceps", "Kürək", "Qarın", "Çiyin"]);
    expect(names[2]).toEqual(["Ayaq", "Biceps", "Kürək", "Qarın", "Sinə", "Triceps", "Çiyin"]);
    expect(dayMuscles(READY.days[0]).find(m => m.group === "Sinə")).toMatchObject({ sets: 4 });
  });
});

describe("məşq taymeri", () => {
  it("counts through pauses and from clock stamps", () => {
    let w = begin(IDLE, "A", 1000);
    expect(begin(w, "B", 5000)).toBe(w);
    w = pause(w, 61_000);
    expect(elapsed(w, 999_999)).toBe(60_000);
    w = begin(w, "B", 100_000);
    expect(w.day).toBe("A");
    expect(elapsed(w, 105_000)).toBe(65_000);
    expect([clock(65_000), clock(3_725_000)]).toEqual(["01:05", "1:02:05"]);
  });
  it("restores a saved watch and drops broken or forgotten ones", () => {
    const now = 1e12, ok = { day: "A", since: now - 60_000, acc: 0 };
    expect(parse(JSON.stringify(ok), now)).toEqual(ok);
    for (const bad of [null, "", "{", "5", '{"day":1}', JSON.stringify({ ...ok, since: now + 5 }), JSON.stringify({ ...ok, since: now - 5 * 3600_000 })]) expect(parse(bad, now)).toEqual(IDLE);
  });
});
