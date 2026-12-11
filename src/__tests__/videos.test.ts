import { describe, expect, it } from "vitest";
import { VIDEOS } from "../data/videos";
import { EX_MAP } from "../data/exercises";

const files = Object.keys(import.meta.glob("../../public/videos/*.mp4"));

describe("exercise videos", () => {
  it("point at real exercises and shipped files", () => {
    for (const [id, [n]] of Object.entries(VIDEOS)) {
      expect(EX_MAP[id], id).toBeDefined();
      expect(files, id).toContain(`../../public/videos/w${n}.mp4`);
    }
  });
});
