import { describe, expect, it } from "vitest";
import { decodeProgram, encodeProgram } from "../lib/share";
import { DEFAULT, normalize } from "../lib/state";
import type { Program } from "../types";

const p: Program = { id: "g1", name: "Güc proqramı", days: [{ name: "Çərşənbə", items: [
  { uid: "1", exId: "squat", sets: 4, reps: "6–8", section: "main", ss: "a" },
  { uid: "2", exId: "legpress", sets: 3, reps: "10", section: "main", ss: "a" },
  { uid: "3", exId: "plank", sets: 3, reps: "30 san", section: "abs" }] }] };

describe("program sharing", () => {
  it("round-trips through a link, including Azerbaijani text and supersets", () => {
    const r = decodeProgram(`https://example.com/app/#p=${encodeProgram(p)}`)!;
    expect(r.name).toBe("Güc proqramı");
    expect(r.days[0].items.map(i => [i.exId, i.sets, i.reps, i.section])).toEqual([["squat", 4, "6–8", "main"], ["legpress", 3, "10", "main"], ["plank", 3, "30 san", "abs"]]);
    expect(r.days[0].items[0].ss).toBe(r.days[0].items[1].ss);
  });
  it("rejects junk and unknown exercises", () => {
    expect(decodeProgram("hello")).toBeNull();
    expect(decodeProgram(encodeProgram({ ...p, days: [{ name: "x", items: [{ exId: "toString", sets: 3, reps: "1", section: "main" }] }] }))).toBeNull();
  });
  it("keeps saved programs after a reload", () => {
    expect(normalize({ ...DEFAULT, programs: { g1: p } }).programs.g1.days[0].items).toHaveLength(3);
  });
});
