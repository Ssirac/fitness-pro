import type { Exercise } from "../types";

/** Lower case without Azerbaijani marks, so "cekisi" finds "çəkisi" and "Incline" finds "incline". */
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ə/g, "e").replace(/ı/g, "i");

/** Every typed word has to appear somewhere in the name, muscles or equipment, in any order. */
export function finder(query: string): (e: Exercise) => boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return () => true;
  return e => { const hay = fold([e.name, e.target, e.equipment, e.group, ...e.secondary].join(" ")); return words.every(w => hay.includes(w)); };
}
