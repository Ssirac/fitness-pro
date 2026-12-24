import { describe, expect, it } from "vitest";
import { EX_MAP, SHOWN } from "../data/exercises";
import { PROGRAM } from "../data/program";
import { BODY_PARTS, level, weeklySets } from "../lib/muscles";

describe("muscle map", () => {
  it("has exercises behind every region", () => {
    for (const [part, p] of Object.entries(BODY_PARTS)) expect(SHOWN.filter(p!.match).length, part).toBeGreaterThan(0);
  });
  it("shades what the week trains", () => {
    const sets = weeklySets(PROGRAM, EX_MAP);
    expect(sets.chest).toBeGreaterThan(0);
    expect([level(3), level(6), level(12)]).toEqual([1, 2, 3]);
  });
});
