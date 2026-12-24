import { describe, expect, it } from "vitest";
import { ANIMS } from "../data/anims";
import { EX_MAP, nameKey, SHOWN } from "../data/exercises";
import { BASE, EXTRA_DAY } from "../data/program";
import { modelTime, phaseAt } from "../data/videos";

const files = Object.keys(import.meta.glob("../../public/anim/*.{mp4,jpg}"));

describe("exercise animations", () => {
  it("paces the model like the clip", () => {
    expect(modelTime(0, false)).toBe(0);
    expect(modelTime(1.2 + .35, false)).toBeCloseTo(1.65);
    expect(modelTime(4 + .6, false)).toBeCloseTo(.75);
    expect(modelTime(2.1, true)).toBe(1.55);
  });
  it("names the half of the repetition on screen", () => {
    expect([phaseAt(.5, false), phaseAt(2, false)]).toEqual(["up", "down"]);
    expect([phaseAt(.5, true), phaseAt(3, true)]).toEqual(["down", "up"]);
  });
  it("point at real exercises and shipped files", () => {
    for (const [id, name] of Object.entries(ANIMS)) {
      expect(EX_MAP[id], id).toBeDefined();
      for (const ext of ["mp4", "jpg"]) expect(files, id).toContain(`../../public/anim/${name}.${ext}`);
    }
  });
  it("each has a model for the 3D view", () => {
    const models = Object.keys(import.meta.glob("../../public/3d/*.glb"));
    for (const name of new Set(Object.values(ANIMS))) expect(models, name).toContain(`../../public/3d/${name}.glb`);
  });
  it("cover the whole program and everything offered to pick", () => {
    for (const i of [...BASE, EXTRA_DAY].flatMap(d => d.items)) expect(ANIMS[i.exId], i.exId).toBeDefined();
    expect(SHOWN.every(e => ANIMS[e.id])).toBe(true);
    expect(new Set(SHOWN.map(e => nameKey(e.name))).size, "no name twice").toBe(SHOWN.length);
  });
});
