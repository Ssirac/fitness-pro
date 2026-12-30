import type { Goal, Level, MyProgram, PlanItem } from "../types";
import { EX_MAP } from "../data/exercises";
import { customId } from "../data/program";
import { isTimed } from "./kind";

/** What a person can have. "bench" is any flat or adjustable bench, "bar" a pull-up bar. */
export const GEAR = [
  ["bb", "Ştanqa"], ["db", "Qantel"], ["bench", "Skamya"], ["bar", "Turnik"], ["cable", "Kabel qurğusu"], ["machine", "Maşınlar"], ["band", "Rezin"]
] as const;
export type Gear = (typeof GEAR)[number][0];
export type Place = "gym" | "home";
export const GYM: Gear[] = ["bb", "db", "bench", "bar", "cable", "machine", "band"];
export const HOME_GEAR: Gear[] = ["db", "bench", "bar", "band", "bb"];

export interface Wishes { goal: Goal; level: Level; days: number; place: Place; gear: Gear[]; }

export const GOALS: { id: Goal; label: string; hint: string }[] = [
  { id: "muscle", label: "Əzələ artırmaq", hint: "8–12 təkrar, 90 san istirahət" },
  { id: "strength", label: "Güclənmək", hint: "Əsas hərəkətlər 4–6 təkrar, 3 dəq istirahət" },
  { id: "fat", label: "Arıqlamaq", hint: "12–15 təkrar, 45 san istirahət" },
  { id: "fit", label: "Formada qalmaq", hint: "10–12 təkrar, 60 san istirahət" }
];
export const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: 1, label: "Başlanğıc", hint: "0–6 ay məşq" }, { id: 2, label: "Orta", hint: "6 ay – 2 il" }, { id: 3, label: "Peşəkar", hint: "2 ildən çox" }
];

type Slot = "squat" | "lunge" | "hinge" | "quad" | "ham" | "glute" | "calf" | "press" | "incline" | "fly" | "shoulder" | "side" | "rear" | "pull" | "row" | "biceps" | "triceps" | "abs" | "core";
type Row = [id: string, needs: string, min?: Level, max?: Level];

/** Candidates per movement, best first. `min`/`max` limit an exercise to a level. */
const POOL: Record<Slot, Row[]> = {
  squat: [["legpress", "machine", 1, 1], ["squat", "bb"], ["goblet", "db"], ["frontsquat", "bb", 3], ["legpress", "machine", 2], ["dbsquat", "db"], ["bwsquat", ""]],
  lunge: [["dblunge", "db"], ["rearlunge", "db"], ["barlunge", "bb", 2], ["bwlunge", ""]],
  hinge: [["rdl", "bb", 2], ["dbsldl", "db"], ["deadlift", "bb", 2], ["rdl", "bb"], ["pullthrough", "cable"], ["singlebridge", ""]],
  quad: [["legext", "machine"], ["singlelegext", "machine"], ["fsplitsq", "db"], ["bwlunge", ""]],
  ham: [["legcurl", "machine"], ["seatedcurl", "machine"], ["fnordic", "", 3], ["dbsldl", "db"], ["singlebridge", ""]],
  glute: [["hipthrust", "bb bench"], ["cablekick", "cable"], ["singlebridge", ""], ["glutekick", ""]],
  calf: [["calf", "machine"], ["seatedcalf", "machine"], ["dbcalf", "db"], ["barcalf", "bb"]],
  press: [["machpress", "machine", 1, 1], ["bench", "bb bench"], ["dbbench", "db bench"], ["machpress", "machine"], ["dbfloor", "db"], ["floorpress", "bb"], ["pushups", ""], ["widepush", ""]],
  incline: [["incdb", "db bench"], ["inclinemachine", "machine"], ["barincline", "bb bench"], ["declpush", "bench"], ["widepush", ""]],
  fly: [["cablefly", "cable"], ["butterfly", "machine"], ["dbfly", "db bench"]],
  shoulder: [["levshpress", "machine", 1, 1], ["shpress", "db"], ["military", "bb"], ["seatedshp", "db bench"], ["levshpress", "machine"], ["handstand", "", 3]],
  side: [["lateral", "db"], ["cablelat", "cable"]],
  rear: [["facepull", "cable"], ["machrev", "machine"], ["rearbent", "db"], ["bandpartshp", "band"]],
  pull: [["latpull", "cable"], ["pullups", "bar", 2], ["closelat", "cable"], ["chinup", "bar"], ["pullover", "db bench"], ["superman", ""]],
  row: [["seatedrow", "cable"], ["bbrow", "bb", 2], ["chestrow", "db bench"], ["dbrow", "db bench"], ["twodbrow", "db"], ["bbrow", "bb"], ["invrow", "bar"], ["superman", ""]],
  biceps: [["ezcurl", "bb"], ["dbcurl", "db"], ["cablecurl", "cable"], ["hammer", "db"], ["inccurl", "db bench"], ["chinup", "bar", 2]],
  triceps: [["ropepush", "cable"], ["dbtriext", "db"], ["ohtri", "cable"], ["closebench", "bb bench"], ["benchdips", "bench"], ["fcloseush", ""]],
  abs: [["cablecrunch", "cable"], ["hangknee", "bar"], ["hangleg", "bar", 2], ["revcrunch", ""], ["crunches", ""]],
  core: [["plank", ""], ["sidebridge", ""], ["deadbug", ""], ["russian", "", 2]]
};
const BIG = new Set<Slot>(["squat", "hinge", "press", "incline", "shoulder", "pull", "row", "lunge"]);

/** Ordered by importance: a beginner keeps the first five, an advanced lifter does eight. */
const PLANS: Record<string, { title: string; slots: Slot[] }> = {
  fullA: { title: "Bütün bədən A", slots: ["squat", "press", "row", "shoulder", "abs", "biceps", "ham", "calf"] },
  fullB: { title: "Bütün bədən B", slots: ["hinge", "incline", "pull", "side", "core", "triceps", "quad", "calf"] },
  fullC: { title: "Bütün bədən C", slots: ["squat", "press", "pull", "rear", "abs", "lunge", "biceps", "triceps"] },
  push: { title: "Sinə, Çiyin, Triceps", slots: ["press", "shoulder", "incline", "triceps", "side", "fly", "abs", "core"] },
  pull: { title: "Kürək, Biceps", slots: ["pull", "row", "biceps", "rear", "core", "row", "biceps", "abs"] },
  legs: { title: "Ayaq, Qarın", slots: ["squat", "hinge", "ham", "quad", "abs", "calf", "glute", "lunge"] },
  upper: { title: "Yuxarı bədən", slots: ["press", "row", "shoulder", "pull", "biceps", "triceps", "side", "rear"] },
  lower: { title: "Aşağı bədən", slots: ["squat", "hinge", "abs", "quad", "calf", "ham", "glute", "core"] }
};
const SPLIT: Record<number, [weekdays: number[], beginner: string[], other: string[]]> = {
  2: [[0, 3], ["fullA", "fullB"], ["fullA", "fullB"]],
  3: [[0, 2, 4], ["fullA", "fullB", "fullC"], ["push", "pull", "legs"]],
  4: [[0, 1, 3, 4], ["upper", "lower", "upper", "lower"], ["upper", "lower", "upper", "lower"]],
  5: [[0, 1, 2, 4, 5], ["upper", "lower", "push", "pull", "legs"], ["push", "pull", "legs", "upper", "lower"]],
  6: [[0, 1, 2, 3, 4, 5], ["push", "pull", "legs", "push", "pull", "legs"], ["push", "pull", "legs", "push", "pull", "legs"]]
};
export const DAY_CHOICES = [2, 3, 4, 5, 6];
const COUNT: Record<Level, number> = { 1: 5, 2: 6, 3: 8 };
export const REST: Record<Goal, number> = { muscle: 90, strength: 180, fat: 45, fit: 60 };

function scheme(slot: Slot, exId: string, goal: Goal, level: Level): [sets: number, reps: string] {
  if (exId === "plank" || exId === "sidebridge") return [3, level === 1 ? "20–30 san" : "30–60 san"];
  if (slot === "abs" || slot === "core") return [3, "12–15"];
  const big = BIG.has(slot);
  if (goal === "strength") return big ? (level === 1 ? [3, "5–8"] : [level === 3 ? 5 : 4, "4–6"]) : [3, "8–12"];
  if (goal === "fat") return [3, "12–15"];
  if (goal === "fit") return [level === 1 ? 2 : 3, "10–12"];
  return big ? [level === 3 ? 4 : 3, "8–12"] : [3, "12–15"];
}

export interface Plan { program: MyProgram; custom: Record<string, PlanItem[]>; }

/** Builds a full week from the wishes. Uses only exercises the person has equipment for, and varies repeated days. */
export function generate(w: Wishes, uid: () => string): Plan {
  const have = new Set<string>(w.gear), [weekdays, first, other] = SPLIT[Math.min(6, Math.max(2, w.days))];
  const used = new Map<string, number>(); // how often an exercise is already in the week
  const custom: Plan["custom"] = {}, days: MyProgram["days"] = {};
  (w.level === 1 ? first : other).forEach((key, n) => {
    const today = new Set<string>(), items: PlanItem[] = [];
    for (const slot of PLANS[key].slots) {
      if (items.length >= COUNT[w.level]) break;
      const fits = POOL[slot].filter(([id, needs, min = 1, max = 3]) => EX_MAP[id] && !today.has(id) && w.level >= min && w.level <= max && needs.split(" ").every(g => !g || have.has(g)));
      // bodyweight stand-ins only when nothing loaded fits; among the rest the least used comes first
      const loaded = fits.filter(r => r[1]), pick = [...(loaded.length ? loaded : fits)].sort((a, b) => (used.get(a[0]) ?? 0) - (used.get(b[0]) ?? 0))[0];
      if (!pick) continue;
      const id = pick[0], [sets, reps] = scheme(slot, id, w.goal, w.level);
      today.add(id); used.set(id, (used.get(id) ?? 0) + 1);
      items.push({ uid: uid(), exId: id, sets, reps, section: EX_MAP[id].group === "Qarın" || isTimed(EX_MAP[id].group) ? "abs" : "main" });
    }
    items.sort((a, b) => +(a.section === "abs") - +(b.section === "abs"));
    custom[customId(weekdays[n])] = items; days[weekdays[n]] = PLANS[key].title;
  });
  return { program: { name: `${GOALS.find(g => g.id === w.goal)!.label} · ${weekdays.length} gün`, days }, custom };
}
