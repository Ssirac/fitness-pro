/** Estimated one-rep max (Epley formula). Reliable for roughly 1–12 reps. */
export const oneRM = (weight: number, reps: number) => (reps <= 1 ? weight : weight * (1 + reps / 30));

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
/** Plates to load on ONE side of the bar. `rest` is the weight that cannot be made with these plates. */
export function plates(total: number, bar = 20, sizes = PLATES): { side: number[]; rest: number } {
  const want = Math.max(0, (total - bar) / 2), list = [...sizes].sort((a, b) => b - a);
  let left = want;
  const side: number[] = [];
  for (const p of list) while (left >= p - 1e-9) { side.push(p); left -= p; }
  if (left > 1e-9 && list !== PLATES) { const exact = combine(want, list); if (exact) return { side: exact, rest: 0 }; }
  return { side, rest: Math.round(left * 2 * 100) / 100 };
}
/** The fewest plates that give exactly this weight; needed when a size is missing (30 kg is 15 + 15 without a 5). */
function combine(want: number, sizes: number[]): number[] | null {
  const U = 4, goal = Math.round(want * U); // quarter kilos
  if (Math.abs(goal / U - want) > 1e-6 || goal > 1200) return null;
  const from: (number | null)[] = [0], n = [0];
  for (let i = 1; i <= goal; i++) {
    from[i] = null; n[i] = Infinity;
    for (const p of sizes) { const j = i - Math.round(p * U); if (j >= 0 && n[j] + 1 < n[i]) { n[i] = n[j] + 1; from[i] = p; } }
  }
  if (from[goal] === null) return null;
  const out: number[] = [];
  for (let i = goal; i > 0; i -= Math.round(from[i]! * U)) out.push(from[i]!);
  return out.sort((a, b) => b - a);
}
