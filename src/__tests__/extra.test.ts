import { describe, expect, it } from "vitest";
import { history, weekVolume } from "../lib/progress";
import { weekBest } from "../lib/records";
import { setsByMuscle } from "../lib/session";
import { normalize } from "../lib/state";

const at = new Date(2026, 11, 8, 18, 0).getTime();
const wk = "2026-12-07";
// the item is not in the extra list any more: history must still show it
const state = normalize({ logs: { [wk]: { "extra:u1:dbbench": { done: true, weight: 20, reps: 10, at, sets: 4 } } } });

describe("extra workout in statistics", () => {
  it("keeps timestamp and sets through storage", () => {
    expect(state.logs[wk]["extra:u1:dbbench"]).toMatchObject({ at, sets: 4 });
  });
  it("counts volume, sets per muscle and the weekly best", () => {
    expect(weekVolume(state, wk)).toBe(800);
    expect(setsByMuscle(state, wk)).toEqual([{ group: "Sinə", sets: 4 }]);
    expect(weekBest(state, "dbbench", wk)).toBe(20);
  });
  it("lists the session on the day it was done", () => {
    const [h] = history(state);
    expect(h.day.id).toBe("extra");
    expect(h.date.getDate()).toBe(8);
    expect(h.stats.done).toBe(1);
  });
});
