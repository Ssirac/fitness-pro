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
  seatedrow: { bad: "Gövdə qabaq-arxa yellənir", good: "Gövdə dik, dirsəklər arxaya çəkilir" },
  // biceps
  hammer: { bad: "Gövdə yellənir, dirsəklər qabağa çıxır", good: "Gövdə dik, dirsəklər bədənin yanında sabitdir", side: true },
  "dumbbell-curl": { bad: "Gövdə yellənir, dirsəklər qabağa çıxır", good: "Gövdə dik, dirsəklər bədənin yanında sabitdir", side: true },
  inccurl: { bad: "Kürək skamyadan qalxır, dirsəklər qabağa gedir", good: "Kürək skamyada, dirsəklər aşağıda sabit qalır" },
  preacher: { bad: "Gövdə arxaya atılır, dirsəklər yastıqdan qalxır", good: "Yuxarı qol bütün hərəkət boyu yastığa söykənir" },
  // triceps
  pushdown: { bad: "Gövdə çəkinin üstünə yıxılır, dirsəklər qabağa çıxır", good: "Gövdə sabit, yalnız dirsək açılıb-bükülür" },
  ropepush: { bad: "Gövdə çəkinin üstünə yıxılır, dirsəklər qabağa çıxır", good: "Gövdə sabit, aşağıda ip yanlara açılır" },
  ohtri: { bad: "Bel həddən artıq əyilir", good: "Qarın sıxılıb, gövdə dik, dirsəklər yuxarı baxır" },
  ezskull: { bad: "Dirsəklər yana açılır", good: "Dirsəklər çiyin enində, yuxarı qol tərpənmir" },
  kickback: { bad: "Dirsək aşağı düşür, qol yellənir", good: "Yuxarı qol gövdəyə paralel sabitdir, yalnız dirsək açılır" },
  tridips: { bad: "Çiyinlər qulağa qalxır, həddən artıq dərinə enir", good: "Çiyinlər aşağıda, dirsək təxminən 90° olanda dayanır" },
  chestdips: { bad: "Çiyinlər qulağa qalxır, həddən artıq dərinə enir", good: "Gövdə azca qabağa, çiyinlər aşağıda, dirsək təxminən 90°" },
  "barbell-close-grip-bench-press": { bad: "Dirsəklər yana açılır, ştanq boyuna yaxın enir", good: "Dirsəklər gövdəyə yaxın, ştanq sinənin aşağısına enir" },
  // sinə
  incdb: { bad: "Dirsəklər 90° yana açılır, qantellər boyun səviyyəsinə enir", good: "Dirsəklər 45–70°, qantellər sinənin yuxarısına enir" },
  "barbell-incline-bench-press": { bad: "Dirsəklər 90° yana açılır, ştanq boyuna enir", good: "Dirsəklər 45–70°, ştanq sinənin yuxarısına enir" },
  "dumbbell-bench-press": { bad: "Dirsəklər 90° yana açılır, qantellər boyun səviyyəsinə enir", good: "Dirsəklər 45–70°, qantellər sinə səviyyəsinə enir" },
  cablefly: { bad: "Dirsəklər çox bükülür, hərəkət presə çevrilir", good: "Dirsəklər azca bükülü qalır, qollar geniş qövs çəkir" },
  crossover: { bad: "Dirsəklər çox bükülür, hərəkət presə çevrilir", good: "Dirsəklər azca bükülü qalır, qollar geniş qövs çəkir" },
  // kürək
  chestrow: { bad: "Sinə skamyadan qalxır, çəkini bel qaldırır", good: "Sinə skamyada qalır, dirsəklər arxaya çəkilir" },
  straightarm: { bad: "Dirsəklər bükülür, kürək əvəzinə qollar işləyir", good: "Qollar demək olar düz, hərəkət çiyindən gəlir" },
  facepull: { bad: "Gövdə arxaya atılır, dirsəklər aşağı düşür", good: "Gövdə dik, dirsəklər çiyin səviyyəsində, ip üzə gəlir" },
  dbrow: { bad: "Gövdə burulur, çəkini bel qaldırır", good: "Kürək yerə paralel sabitdir, dirsək arxaya çəkilir" },
  "dumbbell-bent-over-row": { bad: "Kürək yumrulanır", good: "Kürək düz, gövdə bucağı dəyişmir" },
  "pull-up": { bad: "Yarıya qədər qalxır, ayaqla təkan verir", good: "Bədən sabit, çənə turnikin üstünə çıxır, sonra qollar tam açılır" },
  "barbell-good-morning": { bad: "Kürək yumrulanır", good: "Kürək düz, çanaq arxaya gedir" },
  // çiyin
  "barbell-upright-row": { bad: "Ştanq çənəyə qədər qalxır, çiyinlər sıxılır", good: "Ştanq sinə səviyyəsində dayanır, çiyinlər aşağıda" },
  "dumbbell-front-raise": { bad: "Gövdə yellənir, qantel başdan yuxarı atılır", good: "Gövdə dik, qantel çiyin səviyyəsində dayanır" },
  "dumbbell-rear-delt-fly": { bad: "Gövdə hər təkrarda yuxarı atılır", good: "Gövdə bucağı sabit, yalnız qollar yana açılır" },
  // ayaq
  legpress: { bad: "Çanaq oturacaqdan qalxır, bel yumrulanır", good: "Çanaq və bel söykənəcəkdə qalır, dərinlik buna görə seçilir" },
  legcurl: { bad: "Çanaq yastıqdan qalxır", good: "Çanaq yastığa sıxılıb, yalnız diz bükülür" },
  legext: { bad: "Çanaq oturacaqdan qalxır, gövdə qabağa yıxılır", good: "Çanaq və kürək söykənib, yalnız diz açılır" },
  calf: { bad: "Dizlərlə təkan verilir, daban azca qalxır", good: "Dizlər düz, daban tam yuxarı qalxır", side: true },
  "barbell-hip-thrust": { bad: "Yuxarıda bel həddən artıq əyilir", good: "Yuxarıda gövdə düz xətt, güc sağrıdan gəlir" },
  "glute-bridge": { bad: "Yuxarıda bel həddən artıq əyilir", good: "Çiyindən dizə qədər düz xətt, güc sağrıdan gəlir" },
  "bodyweight-squat": { bad: "Dabanlar yerdən qalxır, gövdə qabağa yıxılır", good: "Dabanlar yerdə, sinə açıq qalır" },
  "dumbbell-goblet-squat": { bad: "Kürək yumrulanır, qantel sinədən uzaqlaşır", good: "Qantel sinəyə yaxın, gövdə dik" },
  frontsquat: { bad: "Dirsəklər düşür, kürək yumrulanır", good: "Dirsəklər yuxarıda, gövdə dik" },
  "barbell-sumo-deadlift": { bad: "Dizlər içəri əyilir", good: "Dizlər ayaq barmaqları istiqamətində açılır" },
  "dumbbell-reverse-lunge": { bad: "Ön diz içəri əyilir, gövdə qabağa yıxılır", good: "Ön diz ayaqla eyni xətdə, gövdə dik" },
  // qarın
  cablecrunch: { bad: "Kürək düz qalır, çanaq arxaya gedir", good: "Çanaq yerində, gövdə qarından bükülür" },
  "hanging-knee-raise": { bad: "Bədən yellənir, dizləri təkan qaldırır", good: "Bədən sabit, dizlər yavaş qalxıb-enir" },
  hangleg: { bad: "Bədən yellənir, ayaqları təkan qaldırır", good: "Bədən sabit, ayaqlar yavaş qalxıb-enir" },
  crunches: { bad: "Boyun əllə çəkilir, kürək yerdən qalxmır", good: "Boyun sərbəst, kürəyin yuxarısı qarınla qalxır" },
  "lying-leg-raise": { bad: "Ayaqlar enəndə bel döşəmədən qopur", good: "Bel döşəməyə sıxılıb, ayaqlar yalnız buna imkan verən qədər enir" }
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
