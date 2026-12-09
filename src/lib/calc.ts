/** Estimated one-rep max (Epley formula). Reliable for roughly 1–12 reps. */
export const oneRM = (weight: number, reps: number) => (reps <= 1 ? weight : weight * (1 + reps / 30));

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
/** Plates to load on ONE side of the bar. `rest` is the weight that cannot be made with these plates. */
export function plates(total: number, bar = 20): { side: number[]; rest: number } {
  let left = Math.max(0, (total - bar) / 2);
  const side: number[] = [];
  for (const p of PLATES) while (left >= p - 1e-9) { side.push(p); left -= p; }
  return { side, rest: Math.round(left * 2 * 100) / 100 };
}
