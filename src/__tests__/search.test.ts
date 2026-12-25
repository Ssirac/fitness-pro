import { describe, expect, it } from "vitest";
import { SHOWN } from "../data/exercises";
import { finder, fold } from "../lib/search";

const names = (q: string) => SHOWN.filter(finder(q)).map(e => e.name);

describe("exercise search", () => {
  it("ignores word order and Azerbaijani marks", () => {
    expect(names("curl dumbbell alternating")).toContain("Alternating Dumbbell Curl");
    expect(names("Çiyin").length).toBeGreaterThan(0);
    expect(names("ciyin")).toEqual(names("ÇİYİN"));
    expect(fold("Bədən çəkisi, ağırlıq")).toBe("beden cekisi, agirliq");
  });
  it("keeps everything for an empty query and nothing for nonsense", () => {
    expect(names("  ").length).toBe(SHOWN.length);
    expect(names("zzqq")).toEqual([]);
  });
});
