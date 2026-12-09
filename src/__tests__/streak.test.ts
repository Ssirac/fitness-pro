import { expect, it } from "vitest";
import { normalize } from "../lib/state";
import { needsBackup, weekStreak } from "../lib/streak";

const log = { "mon:1:bench": { done: true, weight: 40, reps: 10 } };
const state = normalize({ logs: { "2026-11-16": log, "2026-11-30": log, "2026-12-07": log } });
const now = new Date(2026, 11, 16); // the week of 14 December, still empty

it("counts consecutive training weeks", () => {
  expect(weekStreak(state, now)).toBe(2);
  expect(weekStreak(normalize({}), now)).toBe(0);
});
it("asks for a backup only when the last one is old", () => {
  expect(needsBackup(state, now.getTime())).toBe(true);
  expect(needsBackup(normalize({ logs: state.logs, prefs: { lastBackup: now.getTime() - 1000 } }), now.getTime())).toBe(false);
  expect(needsBackup(normalize({}), now.getTime())).toBe(false);
});
