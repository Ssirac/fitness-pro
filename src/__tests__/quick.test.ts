import { describe, expect, it } from "vitest";
import { SHOWN } from "../data/exercises";
import { FULL_BODY, QUICK_CHOICES, quickPick } from "../lib/quick";

describe("surprise workout", () => {
  it("offers five different movements for every choice", () => {
    for (const c of QUICK_CHOICES) {
      const list = quickPick(SHOWN, c);
      expect(list, c).toHaveLength(5);
      expect(new Set(list.map(e => e.id)).size, c).toBe(5);
      if (c !== FULL_BODY) expect(list.every(e => e.group === c), c).toBe(true);
    }
  });
});
