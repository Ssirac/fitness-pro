import { describe, expect, it } from "vitest";
import { EX_MAP, SHOWN } from "../data/exercises";
import { related } from "../lib/related";

describe("related movements", () => {
  it("stay in the same muscle group and never repeat the open one", () => {
    for (const ex of SHOWN) {
      const r = related(ex, SHOWN);
      expect(r.length, ex.id).toBeGreaterThan(0);
      expect(r.every(e => e.group === ex.group && e.id !== ex.id), ex.id).toBe(true);
      expect(new Set(r.map(e => e.id)).size).toBe(r.length);
    }
  });
  it("puts the same target first", () => {
    const ex = EX_MAP["bench"] ?? SHOWN[0];
    const same = SHOWN.some(e => e.id !== ex.id && e.group === ex.group && e.target === ex.target);
    if (same) expect(related(ex, SHOWN)[0].target).toBe(ex.target);
  });
});
