import type { Muscle as BodyPart } from "react-body-highlighter";
import type { Exercise, Muscle } from "../types";

const part = (group: Muscle, target?: RegExp, not?: RegExp) => (e: Exercise) =>
  e.group === group && (!target || target.test(e.target)) && !(not && not.test(e.target));

/** The clickable regions of the body map and the exercises that train each one. */
export const BODY_PARTS: Partial<Record<BodyPart, { label: string; match: (e: Exercise) => boolean }>> = {
  chest: { label: "Sinə", match: part("Sinə") },
  "front-deltoids": { label: "Ön və yan çiyin", match: part("Çiyin", undefined, /arxa|trapes|rotator/i) },
  "back-deltoids": { label: "Arxa çiyin", match: part("Çiyin", /arxa/i) },
  trapezius: { label: "Trapes", match: e => (e.group === "Çiyin" || e.group === "Kürək") && /trapes/i.test(e.target) },
  "upper-back": { label: "Kürək (lat və orta)", match: part("Kürək", /lat|orta|kürək/i, /aşağı|^bel|trapes/i) },
  "lower-back": { label: "Aşağı bel", match: part("Kürək", /aşağı bel|^bel/i) },
  biceps: { label: "Biceps", match: part("Biceps") },
  triceps: { label: "Triceps", match: part("Triceps") },
  forearm: { label: "Ön qol", match: part("Ön qol") },
  abs: { label: "Qarın", match: part("Qarın", undefined, /oblik|yan/i) },
  obliques: { label: "Yan qarın", match: part("Qarın", /oblik|yan/i) },
  quadriceps: { label: "Ön bud", match: part("Ayaq", /dördbaşlı|quadriceps|ön bud|bütün ayaq/i) },
  hamstring: { label: "Arxa bud", match: part("Ayaq", /arxa bud/i) },
  gluteal: { label: "Sağrı", match: part("Ayaq", /sağrı/i) },
  calves: { label: "Baldır", match: part("Ayaq", /baldır/i) },
  adductor: { label: "Daxili bud", match: part("Ayaq", /daxili bud/i) },
  abductors: { label: "Xarici bud", match: part("Ayaq", /xarici|yan/i) },
};

/** Weekly sets per region, counting each program exercise on every region it belongs to. */
export const weeklySets = (days: { items: { exId: string; sets: number }[] }[], byId: Record<string, Exercise>) => {
  const sets: Partial<Record<BodyPart, number>> = {};
  for (const it of days.flatMap(d => d.items)) {
    const ex = byId[it.exId];
    if (!ex) continue;
    for (const [key, p] of Object.entries(BODY_PARTS) as [BodyPart, { match: (e: Exercise) => boolean }][])
      if (p.match(ex)) sets[key] = (sets[key] ?? 0) + it.sets;
  }
  return sets;
};

/** 1 light, 2 medium, 3 heavy work in a week. */
export const level = (sets: number) => (sets >= 12 ? 3 : sets >= 6 ? 2 : 1);
