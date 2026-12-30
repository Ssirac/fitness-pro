import { describe, expect, it } from "vitest";
import { ANIMS } from "../data/anims";
import { EX_MAP, SHOWN } from "../data/exercises";
import { PROGRAM, syncProgram } from "../data/program";
import type { AppState, Goal, Level, Log } from "../types";
import { DAY_CHOICES, generate, GYM, type Gear } from "../lib/generate";
import { allowedGap, badges, dayStreak, earned, goalOf, plateau, weekSessions, weekTop } from "../lib/motivation";
import { dayIn, dayStats } from "../lib/progress";
import { mergeStates } from "../lib/merge";
import { monthReport } from "../lib/report";
import { sessionSummary, weekMinutes } from "../lib/session";
import { finishSets, setRows, suggest, updateSet } from "../lib/sets";
import { normalize } from "../lib/state";
import { COMPARED, compareOf } from "../data/wrong";
import { isFirstVisit } from "../components/Onboarding";
import { swapsFor } from "../lib/swap";
import { reducer } from "../store";

let n = 0;
const uid = () => "t" + n++;
const at = (d: string, h = 18, m = 0) => new Date(`${d}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`).getTime();
const log = (o: Partial<Log>): Log => ({ done: true, weight: null, reps: null, ...o });
const withLogs = (logs: AppState["logs"]) => normalize({ logs });

describe("program generator", () => {
  const gear: Gear[][] = [GYM, [], ["db"], ["db", "bench"], ["bar"], ["bb", "bench"], ["band"]];
  it("fills every requested day with exercises the person can do", () => {
    for (const goal of ["muscle", "strength", "fat", "fit"] as Goal[]) for (const level of [1, 2, 3] as Level[]) for (const days of DAY_CHOICES) for (const g of gear) {
      const p = generate({ goal, level, days, place: "gym", gear: g }, uid);
      expect(Object.keys(p.program.days)).toHaveLength(days);
      for (const items of Object.values(p.custom)) {
        expect(items.length, `${goal} ${level} ${days} ${g}`).toBeGreaterThanOrEqual(3);
        expect(new Set(items.map(i => i.exId)).size).toBe(items.length);
        expect(items.filter(i => !EX_MAP[i.exId] || !(i.exId in ANIMS))).toEqual([]);
      }
    }
  });
  it("uses no loaded equipment for an empty home, and keeps hard lifts from beginners", () => {
    const ids = (l: Level, g: Gear[]) => Object.values(generate({ goal: "muscle", level: l, days: 4, place: "home", gear: g }, uid).custom).flat().map(i => i.exId);
    expect(ids(2, []).filter(id => /qantel|ştanqa|kabel|maşın|turnik/i.test(EX_MAP[id].equipment))).toEqual([]);
    expect(ids(1, GYM)).not.toContain("deadlift");
    expect(ids(1, GYM)).not.toContain("handstand");
  });
  it("changes the exercises when a day type repeats, and becomes the active week", () => {
    const p = generate({ goal: "muscle", level: 2, days: 4, place: "gym", gear: GYM }, uid);
    expect(p.custom.c0[0].exId).not.toBe(p.custom.c3[0].exId);
    const s = reducer(normalize({ custom: { c5: [{ uid: "x", exId: "bench", sets: 3, reps: "8" }], extra: [{ uid: "y", exId: "bench", sets: 3, reps: "8" }] } }), { t: "applyPlan", ...p, prefs: { goal: "muscle" } });
    expect(s.custom.c5).toBeUndefined(); expect(s.custom.extra).toHaveLength(1); expect(s.prefs.intro).toBe(true);
    expect(normalize(JSON.parse(JSON.stringify(s)))).toEqual(s);
    syncProgram(s.custom, s.schedule, s.program); expect(PROGRAM.map(d => d.weekday)).toEqual([0, 1, 3, 4]); syncProgram({});
  });
});

describe("swapping an exercise for one week", () => {
  it("replaces it in that week only and counts the new one", () => {
    const wk = "2026-12-28", day = PROGRAM[0], old = day.items[1].exId;
    let s = reducer(normalize({}), { t: "swap", wk, key: `${day.id}:1`, exId: "machpress" });
    expect(dayIn(s, wk, day).items[1]).toMatchObject({ exId: "machpress", sets: day.items[1].sets });
    expect(dayIn(s, "2026-12-21", day).items[1].exId).toBe(old);
    s = reducer(s, { t: "patchLog", wk, key: `${day.id}:1:machpress`, patch: { done: true, weight: 50, reps: 10 } });
    expect(dayStats(s, wk, day).done).toBe(1);
    expect(sessionSummary(s, wk, day).done).toBe(1);
    expect(normalize(JSON.parse(JSON.stringify(s))).swaps).toEqual(s.swaps);
    s = reducer(s, { t: "swap", wk, key: `${day.id}:1`, exId: null });
    expect(dayIn(s, wk, day)).toBe(day);
  });
  it("offers the same muscle and nothing from today's list", () => {
    const list = swapsFor(EX_MAP.bench, SHOWN, new Set(["dbbench"]));
    expect(list.length).toBeGreaterThan(5);
    expect(list.every(e => e.group === "Sinə" && e.id !== "dbbench" && e.id !== "bench")).toBe(true);
  });
});

describe("time, streaks and medals", () => {
  it("measures a session from the first finished set", () => {
    const a = updateSet(log({ done: false }), 0, { done: true, w: 40, r: 10 }, 2, at("2026-12-28", 18, 0));
    const b = updateSet({ ...log({ done: false }), ...a }, 1, { done: true, w: 40, r: 10 }, 2, at("2026-12-28", 18, 5));
    expect(b).toMatchObject({ done: true, at: at("2026-12-28", 18, 5) }); expect(b.from).toBeUndefined(); expect(a.from).toBe(at("2026-12-28", 18, 0));
    const s = withLogs({ "2026-12-28": { "mon:0:incdb": { ...log({}), ...a, ...b }, "mon:1:bench": log({ at: at("2026-12-28", 18, 50) }), "wed:0:latpull": log({ at: at("2026-12-30", 9) }) } });
    expect(weekMinutes(s, "2026-12-28")).toBe(50);
  });
  it("counts a workout once half of its plan is done", () => {
    const wk = "2026-12-28", mon = PROGRAM[0], some = (n: number, id = mon.id) => Object.fromEntries(mon.items.slice(0, n).map((it, i) => [`${id}:${i}:${it.exId}`, log({ at: at(wk) + i })]));
    const half = Math.ceil(mon.items.length / 2);
    expect(weekSessions(withLogs({ [wk]: some(half - 1) }), wk)).toBe(0);
    expect(weekSessions(withLogs({ [wk]: some(half) }), wk)).toBe(1);
    expect(weekSessions(withLogs({ [wk]: some(3, "extra") }), wk)).toBe(1);
  });
  it("suggests the last workout's numbers and ticks all sets with them", () => {
    const e = { w: null, r: null, done: false }, last = [{ w: 40, r: 10, done: true }, { w: 40, r: 8, done: true }];
    expect(suggest([e, e], 1, last)).toEqual({ w: 40, r: 8 });
    expect(suggest([{ w: 45, r: 9, done: true }, e], 1, last)).toEqual({ w: 45, r: 9 });
    expect(finishSets([e, e], last)).toEqual(last);
    expect(setRows(log({ weight: 30, reps: 12 }), 2)).toEqual([{ w: 30, r: 12, done: true }, { w: 30, r: 12, done: true }]);
  });
  it("counts days in a row by the pauses the program allows", () => {
    expect(allowedGap([0, 2, 4])).toBe(4); expect(allowedGap([0])).toBe(8);
    const s = withLogs({ "2026-12-14": { "mon:0:bench": log({ at: at("2026-12-14") }) }, "2026-12-21": { "mon:0:bench": log({ at: at("2026-12-23") }), "fri:0:squat": log({ at: at("2026-12-25") }) }, "2026-12-28": { "mon:0:bench": log({ at: at("2026-12-28") }) } });
    expect(dayStreak(s, new Date("2026-12-30T12:00:00"), 4)).toBe(3);
    expect(dayStreak(s, new Date("2027-01-10T12:00:00"), 4)).toBe(0);
  });
  it("awards medals only for what is in the logs", () => {
    expect(badges(normalize({})).some(earned)).toBe(false);
    const s = withLogs({ "2026-12-14": { "mon:0:bench": log({ weight: 60, reps: 8, sets: 3, at: at("2026-12-14") }) }, "2026-12-21": { "mon:0:bench": log({ weight: 65, reps: 8, sets: 3, at: at("2026-12-21") }) } });
    expect(badges(s).filter(earned).map(b => b.id)).toEqual(["w1", "s2", "r1"]);
    expect(weekTop(s, "2026-12-21")).toEqual({ exId: "bench", weight: 65, reps: 8 });
  });
});

describe("guide and comparisons", () => {
  it("shows the guide only to someone without any data", () => {
    expect(isFirstVisit(normalize({}))).toBe(true);
    for (const o of [{ prefs: { intro: true } }, { weights: { bench: 40 } }, { favs: ["bench"] }, { logs: { "2026-12-28": { "mon:0:bench": log({}) } } }]) expect(isFirstVisit(normalize(o))).toBe(false);
  });
  it("never mixes a week made on a new phone with the one in the cloud", () => {
    const item = (uid: string, exId: string) => ({ uid, exId, sets: 3, reps: "8", section: "main" as const });
    const cloud = normalize({ program: { name: "Bulud", days: { "0": "A" } }, custom: { c0: [item("a", "bench")], extra: [item("e", "plank")] }, logs: { "2026-12-21": { "c0:a:bench": log({ weight: 50, at: 5 }) } } });
    const phone = reducer(normalize({}), { t: "applyPlan", ...generate({ goal: "fit", level: 1, days: 3, place: "gym", gear: GYM }, uid), prefs: {} });
    const m = mergeStates(null, phone, cloud);
    expect(m.program).toEqual(cloud.program); expect(m.custom).toEqual(cloud.custom); expect(m.logs).toEqual(cloud.logs);
  });
  it("has comparisons only for animations that exist, with every clip on disk", () => {
    expect(COMPARED.filter(k => !Object.values(ANIMS).includes(k))).toEqual([]);
    const files = Object.keys(import.meta.glob("../../public/anim/*.{mp4,jpg}")).map(f => f.split("/").pop());
    for (const id of Object.keys(ANIMS)) {
      const c = compareOf(id);
      if (c) for (const f of [c.badSrc, c.badPoster, c.goodSrc, c.goodPoster]) expect(files, id).toContain(f.split("/").pop());
    }
  });
});

describe("goals and plateaus", () => {
  const weeks = ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
  const hist = (w: number[], r = [8, 8, 8, 8]) => withLogs(Object.fromEntries(weeks.map((k, i) => [k, { "mon:1:bench": log({ weight: w[i], reps: r[i], sets: 1, at: at(k) }) }])));
  const now = new Date("2026-12-30T12:00:00");
  it("flags three weeks without progress, but not a rep increase or a lighter week", () => {
    expect(plateau(hist([80, 80, 80, 80]), "bench", now)).toMatchObject({ weight: 80, lighter: 72.5 });
    expect(plateau(hist([80, 80, 80, 80], [8, 8, 9, 9]), "bench", now)).toBeNull();
    expect(plateau(hist([75, 77.5, 80, 82.5]), "bench", now)).toBeNull();
    expect(plateau(hist([80, 80, 80, 70]), "bench", now)).toBeNull();
    expect(plateau(hist([80, 80, 80, 80]), "bench", new Date("2027-03-01T12:00:00"))).toBeNull();
  });
  it("measures a goal by the best weight so far", () => {
    const s = reducer(hist([60, 65, 70, 80]), { t: "setGoal", exId: "bench", v: 100 });
    expect(goalOf(s, "bench")).toMatchObject({ best: 80, pct: 80, left: 20 });
    expect(goalOf(reducer(s, { t: "setGoal", exId: "bench", v: null }), "bench")).toBeNull();
    expect(normalize({ goals: { bench: 100, x: -5, y: "a" } }).goals).toEqual({ bench: 100 });
  });
  it("sums a month and compares it with the one before", () => {
    const r = monthReport(hist([60, 65, 70, 80]), 2026, 11);
    expect(r).toMatchObject({ workouts: 3, volume: (65 + 70 + 80) * 8, muscle: "Sinə", days: [7, 14, 21], prev: { workouts: 1, volume: 480 } });
    expect(r.records).toEqual([{ exId: "bench", weight: 80, before: 60 }]);
  });
});
