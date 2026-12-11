import { describe, expect, it } from "vitest";
import { YOUTUBE, youtubeOf } from "../data/youtube";
import { EX_MAP } from "../data/exercises";
import { PROGRAM } from "../data/program";

describe("peşəkar videolar", () => {
  it("every mapped exercise exists and has a well-formed video id and a credited channel", () => {
    for (const id of Object.keys(YOUTUBE)) {
      expect(EX_MAP[id], id).toBeDefined();
      expect(youtubeOf(id)!.id, id).toMatch(/^[\w-]{11}$/);
      expect(youtubeOf(id)!.channel, id).toBeTruthy();
    }
  });
  it("covers every exercise of the weekly program", () => {
    for (const day of PROGRAM) for (const it of day.items) expect(youtubeOf(it.exId), it.exId).toBeDefined();
  });
  it("ignores unknown ids", () => {
    expect(youtubeOf("nope")).toBeUndefined();
    expect(youtubeOf("constructor")).toBeUndefined();
  });
});
