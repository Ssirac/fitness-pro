import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_SCHEDULE, PROGRAM, syncProgram } from "../data/program";
import { history, weekStats, weekVolume } from "../lib/progress";
import { normalize } from "../lib/state";
import { reducer } from "../store";

afterEach(() => syncProgram({}, DEFAULT_SCHEDULE));
const wk = "2026-12-07";

describe("weekly schedule", () => {
  it("gives a repeated workout its own session id", () => {
    syncProgram({}, { "5": "mon", "1": "mon" });
    expect(PROGRAM.map(p => [p.id, p.weekday, p.base])).toEqual([["mon", 1, "mon"], ["mon~2", 5, "mon"]]);
  });
  it("tracks the two sessions separately", () => {
    syncProgram({}, { "0": "mon", "3": "mon" });
    const s = normalize({ logs: { [wk]: { "mon~2:0:incdb": { done: true, weight: 20, reps: 10 } } } });
    expect(weekStats(s, wk)).toMatchObject({ done: 1, total: 18 });
  });
  it("keeps history and volume after a workout leaves the schedule", () => {
    const s = normalize({ logs: { [wk]: { "fri:0:squat": { done: true, weight: 50, reps: 10 } } }, schedule: { "0": "mon" } });
    syncProgram({}, s.schedule);
    expect(weekVolume(s, wk)).toBe(1500);
    expect(history(s)[0].day.base).toBe("fri");
  });
  it("never leaves the week without a training day", () => {
    const s = normalize({});
    expect(reducer(s, { t: "setSchedule", schedule: {} })).toBe(s);
  });
});
