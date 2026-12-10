import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_SCHEDULE, PROGRAM, customActive, syncProgram } from "../data/program";
import { history, weekStats } from "../lib/progress";
import { normalize } from "../lib/state";
import { reducer } from "../store";

afterEach(() => syncProgram({}, DEFAULT_SCHEDULE));
const wk = "2026-12-07";
const item = (uid: string, exId: string) => ({ uid, exId, sets: 3, reps: "10", section: "main" as const });

describe("user-built program", () => {
  it("replaces the default schedule once a day has exercises", () => {
    const program = { name: "x", days: { "1": "Sinə", "4": "" } };
    syncProgram({ c1: [item("a", "bench")] }, DEFAULT_SCHEDULE, program);
    expect(PROGRAM.map(p => [p.id, p.weekday, p.focus])).toEqual([["c1", 1, "Sinə"]]);
    expect(customActive()).toBe(true);
  });
  it("falls back to the default schedule while all days are empty", () => {
    syncProgram({}, DEFAULT_SCHEDULE, { name: "", days: { "2": "" } });
    expect(PROGRAM.map(p => p.id)).toEqual(["mon", "wed", "fri"]);
    expect(customActive()).toBe(false);
  });
  it("tracks and keeps history for custom days", () => {
    const s = normalize({ program: { name: "x", days: { "1": "Sinə" } }, custom: { c1: [item("a", "bench")] }, logs: { [wk]: { "c1:a:bench": { done: true, weight: 50, reps: 8 } } } });
    syncProgram(s.custom, s.schedule, s.program);
    expect(weekStats(s, wk)).toMatchObject({ done: 1, total: 1 });
    syncProgram(s.custom, s.schedule, null);
    expect(history(s)).toHaveLength(1);
  });
  it("sanitises an imported program and reducer sets it", () => {
    expect(normalize({ program: { name: 5, days: { "9": "x" } } }).program).toBeNull();
    const s = reducer(normalize({}), { t: "setProgram", program: { name: "a", days: { "0": "" } } });
    expect(s.program?.days).toEqual({ "0": "" });
  });
});
