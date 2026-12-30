import { ANIMS } from "./anims";

/** The most common mistake of a key lift. `side`: the matching correct clip was filmed from the side as well (y_*). */
const WRONG: Record<string, { bad: string; good: string; side?: boolean }> = {
  squat: { bad: "Dizlər içəri əyilir", good: "Dizlər ayaq barmaqları istiqamətində açılır" },
  "barbell-deadlift": { bad: "Kürək yumrulanır, yük belə düşür", good: "Kürək düz, sinə açıq qalır" },
  bench: { bad: "Dirsəklər 90° yana açılır, ştanq boyuna enir", good: "Dirsəklər təxminən 45–70°, ştanq sinənin aşağı hissəsinə enir" },
  bbrow: { bad: "Gövdə qalxıb yellənir, çəkini bel qaldırır", good: "Gövdə bucağı dəyişmir, yalnız qollar və kürək işləyir" },
  "push-up": { bad: "Bel çökür, çanaq aşağı düşür", good: "Bədən başdan dabana qədər düz xətt" },
  plank: { bad: "Bel çökür, qarın boşalır", good: "Qarın və sağrı sıxılıb, bədən düz xətt" },
  lateral: { bad: "Çiyinlər qulağa qalxır, qantel çiyindən yuxarı atılır", good: "Çiyinlər aşağıda, qantel çiyin səviyyəsində dayanır" },
  latpull: { bad: "Gövdə çox arxaya atılır", good: "Gövdə demək olar tərpənmir, ştanq sinənin üstünə gəlir" },
  bbcurl: { bad: "Gövdə yellənir, dirsəklər qabağa çıxır", good: "Gövdə dik, dirsəklər bədənin yanında sabitdir", side: true },
  ezcurl: { bad: "Gövdə yellənir, dirsəklər qabağa çıxır", good: "Gövdə dik, dirsəklər bədənin yanında sabitdir", side: true },
  "barbell-overhead-press": { bad: "Bel həddən artıq əyilir", good: "Qarın və sağrı sıxılıb, gövdə dik", side: true },
  shpress: { bad: "Bel həddən artıq əyilir", good: "Qarın və sağrı sıxılıb, gövdə dik", side: true },
  rdl: { bad: "Kürək yumrulanır, ştanq ayaqdan uzaqlaşır", good: "Kürək düz, ştanq ayaq boyunca sürüşür" },
  "dumbbell-forward-lunge": { bad: "Gövdə qabağa yıxılır", good: "Gövdə dik, ön daban yerdədir" },
  seatedrow: { bad: "Gövdə qabaq-arxa yellənir", good: "Gövdə dik, dirsəklər arxaya çəkilir" }
};

export interface Compare { bad: string; good: string; badSrc: string; goodSrc: string; badPoster: string; goodPoster: string; }

/** Correct and wrong form of the same movement, in the same tempo and from the same camera. */
export const compareOf = (exId: string): Compare | undefined => {
  const a = Object.prototype.hasOwnProperty.call(ANIMS, exId) ? ANIMS[exId] : "", w = Object.prototype.hasOwnProperty.call(WRONG, a) ? WRONG[a] : undefined;
  if (!w) return undefined;
  const base = `${import.meta.env.BASE_URL}anim/`, g = base + (w.side ? "y_" : "") + a, b = `${base}x_${a}`;
  return { bad: w.bad, good: w.good, badSrc: `${b}.mp4`, badPoster: `${b}.jpg`, goodSrc: `${g}.mp4`, goodPoster: `${g}.jpg` };
};
export const COMPARED = Object.keys(WRONG);
