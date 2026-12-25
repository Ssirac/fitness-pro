import type { Exercise, Muscle } from "../types";

export const FULL_BODY = "Bütün bədən";
export const QUICK_CHOICES: (Muscle | typeof FULL_BODY)[] = [FULL_BODY, "Sinə", "Kürək", "Ayaq", "Çiyin", "Biceps", "Triceps", "Qarın", "Dartınma"];
const FULL: Muscle[] = ["Ayaq", "Sinə", "Kürək", "Çiyin", "Qarın"];

const shuffle = <T,>(list: T[], rnd: () => number) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Five movements for a surprise session: one per big muscle for the full body, otherwise all from one muscle. */
export const quickPick = (pool: Exercise[], choice: Muscle | typeof FULL_BODY, rnd: () => number = Math.random): Exercise[] =>
  choice === FULL_BODY
    ? FULL.flatMap(m => shuffle(pool.filter(e => e.group === m), rnd).slice(0, 1))
    : shuffle(pool.filter(e => e.group === choice), rnd).slice(0, 5);
