import { describe, expect, it } from "vitest";
import { ALL_EXERCISES, EX_MAP, MUSCLES } from "../data/exercises";
import { PRESETS } from "../data/presets";
import { oneRM, plates } from "../lib/calc";
import { equipmentOf } from "../lib/kind";
import { normalize } from "../lib/state";
import { reducer } from "../store";

describe("library data", () => {
  it("has unique ids and names and known groups", () => {
    expect(new Set(ALL_EXERCISES.map(e => e.id)).size).toBe(ALL_EXERCISES.length);
    expect(new Set(ALL_EXERCISES.map(e => e.name.toLowerCase())).size).toBe(ALL_EXERCISES.length);
    expect(ALL_EXERCISES.filter(e => !MUSCLES.includes(e.group))).toEqual([]);
  });
  it("ready-made workouts only use existing exercises", () => {
    expect(PRESETS.flatMap(p => p.items).filter(i => !EX_MAP[i.exId])).toEqual([]);
  });
});

describe("calculator", () => {
  it("estimates a one-rep max", () => { expect(oneRM(100, 1)).toBe(100); expect(Math.round(oneRM(60, 10))).toBe(80); });
  it("splits plates per side and reports what cannot be made", () => {
    expect(plates(100)).toEqual({ side: [25, 15], rest: 0 });
    expect(plates(21).rest).toBe(1);
    expect(plates(10)).toEqual({ side: [], rest: 0 });
  });
});

describe("filters and favourites", () => {
  it("groups equipment labels", () => {
    expect(equipmentOf("Qantel + maili skamya")).toBe("Qantel");
    expect(equipmentOf("Bədən çəkisi / mat")).toBe("Bədən çəkisi");
    expect(equipmentOf("Maşın")).toBe("Maşın");
  });
  it("toggles favourites and cleans imported ones", () => {
    const a = reducer(normalize({}), { t: "toggleFav", exId: "bench" });
    expect(a.favs).toEqual(["bench"]);
    expect(reducer(a, { t: "toggleFav", exId: "bench" }).favs).toEqual([]);
    expect(normalize({ favs: ["bench", "bench", 5, ""] }).favs).toEqual(["bench"]);
  });
});
