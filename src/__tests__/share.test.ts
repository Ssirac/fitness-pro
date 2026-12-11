import { describe, expect, it } from "vitest";
import { decodeProgram, encodeProgram, exCode } from "../lib/share";
import { EX_MAP } from "../data/exercises";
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
  it("still opens version 1 links", () => {
    const old = btoa(unescape(encodeURIComponent(JSON.stringify([1, "Köhnə", [["Gün", [["squat", 4, "6–8", 0, 0]]]]])))).replace(/\+/g, "-").replace(/\//g, "_");
    expect(decodeProgram(old)!.days[0].items[0].exId).toBe("squat");
  });
  it("keeps links short and every exercise code unique", () => {
    const ids = Object.keys(EX_MAP);
    expect(new Set(ids.map(exCode)).size).toBe(ids.length);
    const items = ids.slice(0, 30).map((exId, n) => ({ uid: String(n), exId, sets: 3, reps: "10–12", section: "main" as const }));
    const days = [1, 2, 3].map(n => ({ name: `Gün ${n}`, items: items.slice(0, 10) }));
    expect(encodeProgram({ id: "g", name: "Proqram", days }).length).toBeLessThan(230);
  });
  it("keeps unusual rep targets", () => {
    const own = { ...p, days: [{ name: "x", items: [{ uid: "1", exId: "squat", sets: 3, reps: "AMRAP", section: "main" as const }] }] };
    expect(decodeProgram(encodeProgram(own))!.days[0].items[0].reps).toBe("AMRAP");
  });
  it("keeps saved programs after a reload", () => {
    expect(normalize({ ...DEFAULT, programs: { g1: p } }).programs.g1.days[0].items).toHaveLength(3);
  });
});
