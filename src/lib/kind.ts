import type { Muscle } from "../types";

/** Cardio and stretching are measured in time, not weight × reps. */
export const isTimed = (g: Muscle) => g === "Kardio" || g === "Dartınma";
export const defaultReps = (g: Muscle) => (g === "Kardio" ? "20 dəq" : g === "Dartınma" ? "30 san" : g === "Qarın" ? "15" : "10–12");

export const EQUIPMENT = ["Bədən çəkisi", "Qantel", "Ştanqa", "Kabel", "Maşın", "Kettlebell", "Rezin", "Top", "Digər"] as const;
export type Equipment = (typeof EQUIPMENT)[number];

const RULES: [Equipment, RegExp][] = [
  ["Qantel", /qantel/i], ["Kettlebell", /kettlebell|girya/i], ["Kabel", /kabel/i], ["Ştanqa", /ştanqa|ez /i], ["Rezin", /rezin/i], ["Top", /top/i],
  ["Maşın", /maşın|trenajor|zolağı|velosiped/i], ["Bədən çəkisi", /bədən|turnik|çubuq|mat|skamya|divar|açıq hava/i]
];
/** Collapses the free-text equipment label into one filter category (first match wins). */
export const equipmentOf = (label: string): Equipment => RULES.find(([, re]) => re.test(label))?.[0] ?? "Digər";
