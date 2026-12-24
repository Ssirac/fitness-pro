import type { Exercise, Muscle, Source } from "../types";
import { LIBRARY } from "./library";
import { ANIMS } from "./anims";

const base = import.meta.env.BASE_URL;
const fr = (id: string, ext = "jpg"): [string, string] => [`${base}exercises/${id}/0.${ext}`, `${base}exercises/${id}/1.${ext}`];
const mk = (
  id: string, name: string, group: Muscle, target: string, secondary: string[], equipment: string,
  instructions: string[], mistakes: string[], source: Source = "free-exercise-db", ext = "jpg"
): Exercise => ({ id, name, group, target, secondary, equipment, frames: fr(id, ext), source, instructions, mistakes });

export const EXERCISES: Exercise[] = [
  mk("incdb", "Incline Dumbbell Press", "Sinə", "Yuxarı sinə", ["Ön çiyin", "Triceps"], "Qantel + maili skamya",
    ["Skamyanı 30–45° bucağa qoyun, qantelləri budlarınızın üstündə tutaraq oturun.", "Qantelləri yuxarı qaldırıb yuxarı sinənin üzərində sıxın.", "Dirsəklər skamya xəttindən bir qədər aşağı düşənə qədər yavaş endirin.", "Sərt kilidləmədən yuxarı itələyin."],
    ["Skamyanın həddindən artıq dik qoyulması (çiyin press-inə çevrilir)", "Qantelləri sinədən sıçradıb qaldırmaq", "Dirsəkləri yanlara düz açmaq"]),
  mk("bench", "Bench Press", "Sinə", "Sinə", ["Ön çiyin", "Triceps"], "Ştanqa + düz skamya",
    ["Gözləriniz ştanqın altında olsun, ayaqlar yerdə, kürək sümükləri bir-birinə yığılmış şəkildə uzanın.", "Çiyin enindən bir qədər geniş tutub ştanqı sinənin üstünə çıxarın.", "Dirsəklər bədəndən təxminən 45° aralı olmaqla ştanqı sinənin ortasına endirin.", "Ştanqı yuxarı və bir az geri itələyərək qolları açın."],
    ["Bel və çanağın skamyadan qalxması", "Ştanqı qabırğalardan sıçratmaq", "Biləklərin geriyə əyilməsi"]),
  mk("cablefly", "Cable Chest Fly", "Sinə", "Sinə", ["Ön çiyin"], "Kabel qurğusu",
    ["Kabelləri sinə hündürlüyünə qurun, bir ayağı önə qoyub durun.", "Dirsəklər yüngül bükülü halda hər iki sapı sinənin önündə birləşdirin.", "Əllər görüşəndə 1 saniyə sıxın.", "Sinədə dartılma hiss edənə qədər yavaş açın."],
    ["Dirsəkləri çox bükərək hərəkəti press-ə çevirmək", "Çiyinlərin irəli yuvarlanması", "Gövdə ilə yelləmək"]),
  mk("shpress", "Shoulder Press", "Çiyin", "Çiyin", ["Triceps", "Yuxarı sinə"], "Qantel",
    ["Düz oturun, qantellər çiyin hündürlüyündə, ovuclar önə baxsın.", "Qarın əzələsini sıxıb ağırlıqları başın üstünə itələyin.", "Biləkləri dirsəklərin üstündə saxlayaraq kilidləmədən dayanın.", "Qulaq səviyyəsinə qədər nəzarətlə endirin."],
    ["Belin həddindən artıq əyilməsi", "Ağırlıqları yuxarı yox, önə itələmək", "Ayaqlarla itələyib yelləmək"]),
  mk("lateral", "Dumbbell Lateral Raise", "Çiyin", "Yan çiyin", ["Trapes"], "Qantel",
    ["Düz durun, qantellər yanlarda, dirsəklər yüngül bükülü.", "Qolları yanlara çiyin hündürlüyünə qədər qaldırın.", "Dirsəklərlə rəhbərlik edərək qısa saxlayın.", "2–3 saniyəyə yavaş endirin."],
    ["Bədənlə yelləyərək qaldırmaq", "Əlləri dirsəkdən yuxarı qaldırmaq", "Çiyinləri qulaqlara doğru çəkmək"]),
  mk("ezcurl", "EZ Bar Biceps Curl", "Biceps", "Biceps", ["Ön qol", "Brachialis"], "EZ ştanqa",
    ["EZ ştanqı daxili əyri tutacaqlardan tutun, dirsəklər bədənə yapışıq olsun.", "Biceps tam büzülənə qədər ştanqı qaldırın.", "Arxaya əyilmədən yuxarıda sıxın.", "Tam açılana qədər yavaş endirin."],
    ["Ştanqı qaldırmaq üçün gövdəni yelləmək", "Dirsəklərin irəli getməsi", "Ştanqı sürətlə endirmək"]),
  mk("inccurl", "Incline Dumbbell Curl", "Biceps", "Biceps (uzun baş)", ["Ön qol"], "Qantel + maili skamya",
    ["Skamyanı 45–60° qoyub arxaya yaslanın, qollar düz sallansın.", "Üst qolları sabit saxlayıb hər iki qanteli qaldırın.", "Yuxarıda ovucları yuxarı çevirərək sıxın.", "Tam dartılmaya qədər yavaş endirin."],
    ["Dirsəklərin irəli gəlməsi", "Çiyinlərin skamyadan qalxması", "Tam dartılmanı itirəcək qədər ağır çəki seçmək"]),
  mk("cablecrunch", "Cable Crunch", "Qarın", "Qarın əzələləri", ["Yan qarın"], "Kabel + ip",
    ["Yüksək kabelin altında diz üstə durun, ipi baş yanında tutun.", "Çanağı sabit saxlayıb qabırğa qəfəsini çanağa doğru bükün.", "Aşağıda qarın əzələsini güclü sıxın.", "Çanaq yerindən oynamadan yavaş qayıdın."],
    ["Qarın əvəzinə qollarla çəkmək", "Dabanlara oturmaq", "Onurğanı bükmək əvəzinə çanaq oynağından əyilmək"]),
  mk("hangknee", "Hanging Knee Raise", "Qarın", "Alt qarın", ["Bud bükücüləri", "Ön qol"], "Turnik",
    ["Turnikdən üstdən tutuşla, qollar tam açıq asılın.", "Qarını sıxıb dizləri sinəyə doğru qaldırın.", "Yuxarıda qısa saxlayın.", "Ayaqları yavaş-yavaş endirin."],
    ["Bədəni yelləyərək qaldırmaq", "Çanağı bükmədən yalnız bud bükücüləri ilə qaldırmaq", "Ayaqları sürətlə düşürmək"], "repdb", "webp"),
  mk("latpull", "Lat Pulldown", "Kürək", "Lat (geniş kürək)", ["Biceps", "Arxa çiyin"], "Kabel / maşın",
    ["Çubuğu çiyin enindən geniş tutun, budları dayağın altına yerləşdirin.", "Bir az arxaya əyilib çubuğu yuxarı sinəyə çəkin.", "Dirsəkləri aşağı sürüb kürək sümüklərini birləşdirin.", "Qollar düzələnə qədər çubuğu yavaş yuxarı buraxın."],
    ["Çox arxaya yıxılıb ətalətlə çəkmək", "Çubuğu boyun arxasına çəkmək", "Çiyinləri yuxarı çəkmək"]),
  mk("seatedrow", "Seated Cable Row", "Kürək", "Orta kürək", ["Lat", "Biceps"], "Kabel qurğusu",
    ["Ayaqlar platformada, dizlər yüngül bükülü, onurğa dik oturun.", "Sapı aşağı qabırğalara çəkin, dirsəkləri arxaya sürün.", "Kürək sümüklərini 1 saniyə birləşdirin.", "Beli yuvarlamadan qolları yavaş açın."],
    ["Gövdəni irəli-geri yelləmək", "Çiyinləri qaldırmaq", "Dartılma anında beli yuvarlamaq"]),
  mk("chestrow", "Chest Supported Row", "Kürək", "Yuxarı və orta kürək", ["Arxa çiyin", "Biceps"], "Qantel + maili skamya",
    ["Sinəniz skamyaya dəyməklə 30–45° maili skamyada üzüstə uzanın, hər əlinizdə qantel olsun.", "Dirsəkləri bədənə yaxın saxlayıb ağırlıqları bud istiqamətinə çəkin.", "Yuxarıda kürək sümüklərini birləşdirin.", "Qollar tam açılana qədər nəzarətlə endirin."],
    ["Sinənin dayaqdan qalxması", "Ağırlıqları ətalətlə qaldırmaq", "Hərəkət amplitudasını qısaltmaq"]),
  mk("straightarm", "Straight Arm Pulldown", "Kürək", "Lat (geniş kürək)", ["Triceps (uzun baş)", "Core"], "Kabel + çubuq",
    ["Yüksək kabelə üz tutub qollar düz, bədən yüngül önə əyilmiş durun.", "Qolları demək olar ki, düz saxlayıb çubuğu budlara qədər çəkin.", "Aşağıda latı sıxın.", "Dərin dartılma hiss edənə qədər nəzarətlə qayıdın."],
    ["Dirsəkləri bükərək pushdown-a çevirmək", "Çox dik durmaq", "Çanaqla yelləmək"]),
  mk("ropepush", "Rope Triceps Pushdown", "Triceps", "Triceps", ["Ön qol"], "Kabel + ip",
    ["Yüksək kabelə yaxın durun, dirsəklər bədənə yapışıq olsun.", "Qollar düzələnə qədər ipi aşağı itələyin.", "Aşağıda ipin uclarını yanlara ayırıb sıxın.", "Ön qollar yerə paralel olana qədər yavaş qayıdın."],
    ["Dirsəklərin irəli getməsi və ya yanlara açılması", "Bədən çəkisi ilə itələmək üçün qurğunun üstünə əyilmək", "Qısa və tələsik təkrarlar"]),
  mk("ohtri", "Overhead Cable Triceps Extension", "Triceps", "Triceps (uzun baş)", ["Ön qol"], "Kabel + ip",
    ["Aşağı kabelə arxanı çevirin, ip baş arxasında, bir ayaq önə qoyun.", "Üst qolları qulaq yanında, dirsəkləri irəli baxdırın.", "Qolları başın üstündə tam açın.", "Dərin triceps dartılması üçün ipi baş arxasına qaytarın."],
    ["Dirsəklərin yanlara açılması", "Belin əyilməsi", "Ön qol əvəzinə bütün qolu hərəkət etdirmək"]),
  mk("revcrunch", "Reverse Crunch", "Qarın", "Alt qarın", ["Bud bükücüləri"], "Bədən çəkisi / mat",
    ["Arxası üstə uzanın, dizlər 90° bükülü, əllər yanlarda.", "Çanağı yerdən qaldırıb dizləri sinəyə doğru çəkin.", "Yuxarıda yelləmədən saxlayın.", "Quyruq sümüyü yerə toxunana yaxın qədər yavaş endirin."],
    ["Ayaqları yelləyərək qaldırmaq", "Qollarla itələmək", "Çanağı sürətlə yerə atmaq"]),
  mk("plank", "Plank", "Qarın", "Core", ["Çiyin", "Sağrı"], "Bədən çəkisi / mat",
    ["Ön qolları yerə qoyun, dirsəklər çiyinlərin altında olsun.", "Ayaqları uzadıb baş-dabana düz xətt yaradın.", "Qarın və sağrını sıxın, sakit nəfəs alın.", "Hədəf müddət boyu saxlayın."],
    ["Çanağın sallanması", "Çanağı çox yuxarı qaldırmaq", "Nəfəsi saxlamaq və ya boynu sallamaq"]),
  mk("squat", "Squat", "Ayaq", "Dördbaşlı bud və sağrı", ["Arxa bud", "Core"], "Ştanqa + rack",
    ["Ştanqı üst kürəyə qoyun, ayaqlar çiyin enində, ayaq barmaqları bir az xaricə.", "Core-u sıxıb budlar ən azı yerə paralel olana qədər geriyə və aşağı oturun.", "Dizlər ayaq barmaqları istiqamətində, sinə dik olsun.", "Bütün tabanla itələyərək qalxın."],
    ["Dizlərin içəri çökməsi", "Dabanların yerdən qalxması", "Aşağıda beli yuvarlamaq"]),
  mk("legpress", "Leg Press", "Ayaq", "Dördbaşlı bud", ["Sağrı", "Arxa bud"], "Leg press maşını",
    ["Kürəyiniz düz, ayaqlar platformada çiyin enində oturun.", "Qurğunu açın və dizlər təxminən 90° olana qədər endirin.", "Dabanlardan itələyib başlanğıca qayıdın.", "Yuxarıda dizləri tam kilidləməyin."],
    ["O qədər dərin enmək ki, çanaq oturacaqdan qalxsın", "Yuxarıda dizləri sərt kilidləmək", "Platformanı aşağıda sıçratmaq"]),
  mk("legcurl", "Leg Curl", "Ayaq", "Arxa bud", ["Baldır"], "Leg curl maşını",
    ["Yastığı topuqların bir az üstünə tənzimləyin və maşında rahat yerləşin.", "Dabanları sağrıya doğru çəkərək çəkini qaldırın.", "Hərəkətin sonunda arxa budu sıxın.", "Tam açılana qədər yavaş qayıdın."],
    ["Çanağın yastıqdan qalxması", "Çəkini cəld qaldırmaq", "Endirmə fazasına nəzarət etməmək"]),
  mk("legext", "Leg Extension", "Ayaq", "Dördbaşlı bud", [], "Leg extension maşını",
    ["Arxa dayağı dizlər maşının oxu ilə eyni xəttdə olacaq qədər tənzimləyin.", "Ayaqları düzələnə qədər açın.", "Büzülməni 1 saniyə saxlayın.", "Çəki qalxanına toxunmadan yavaş endirin."],
    ["Çəkini ətalətlə qaldırmaq", "Çanağı oturacaqdan qaldırmaq", "Çəkini sürətlə endirmək"]),
  mk("calf", "Standing Calf Raise", "Ayaq", "Baldır", ["Soleus"], "Baldır maşını",
    ["Ayağın ön hissəsini platformaya qoyun, çiyinlər yastıqların altında olsun.", "Dabanları tam dartılma üçün aşağı salın.", "Ayaq barmaqlarının ucunda mümkün qədər yuxarı qalxın.", "Yuxarıda 1 saniyə sıxın."],
    ["Təkrarlar arasında sıçramaq", "Dizləri bükmək", "Hərəkət amplitudasını qısaltmaq"]),
  mk("inclinemachine", "Incline Chest Press Machine", "Sinə", "Yuxarı sinə", ["Ön çiyin", "Triceps"], "Maili press maşını",
    ["Oturacağı tənzimləyin ki, tutacaqlar yuxarı sinə hündürlüyündə olsun.", "Qollar demək olar ki düzələnə qədər tutacaqları irəli itələyin.", "Tam açılmada sinəni sıxın.", "Dartılma hiss edənə qədər yavaş qayıdın."],
    ["Çiyinlərin dayaqdan irəli yuvarlanması", "Oturacağın çox alçaq və ya hündür olması", "Dirsəkləri sərt kilidləmək"]),
  mk("preacher", "Preacher Curl", "Biceps", "Biceps (qısa baş)", ["Brachialis"], "EZ ştanqa + preacher skamyası",
    ["Üst qolları yastığa düz qoyun, qoltuqaltı yastığın yuxarı kənarında olsun.", "Biceps tam büzülənə qədər ştanqı qaldırın.", "Yuxarıda sıxın.", "Kilidləməyə az qalmış yavaş endirin."],
    ["Aşağıda düşüb dirsəyi artıq açmaq", "Dirsəkləri yastıqdan qaldırmaq", "Bədənlə yelləmək"]),
  mk("hammer", "Hammer Curl", "Biceps", "Brachialis və biceps", ["Ön qol"], "Qantel",
    ["Qantellər yanlarda, ovuclar bir-birinə baxmaqla durun.", "Biləkləri çevirmədən ağırlıqları qaldırın.", "Dirsəklər yapışıq halda yuxarıda sıxın.", "Yavaş endirin."],
    ["Gövdəni yelləmək", "Dirsəklərin irəli getməsi", "Endirmə fazasını tələsik etmək"]),
  mk("hangleg", "Hanging Leg Raise", "Qarın", "Alt qarın", ["Bud bükücüləri", "Ön qol"], "Turnik",
    ["Turnikdən möhkəm tutub çiyinləri aktiv saxlayaraq asılın.", "Ayaqları düz və ya az bükülü halda bud səviyyəsinə və ya daha yuxarı qaldırın.", "Yuxarıda çanağı bükün.", "Yelləmədən yavaş endirin."],
    ["Ətalətlə yellənmək", "Çiyinlərin qulaqlara qalxması", "Ayaqları sürətlə düşürmək"])
];

export const ALL_EXERCISES: Exercise[] = [...EXERCISES, ...LIBRARY];
/** The same name written two ways ("Lying Leg Curls" and "Lying Leg Curl") gives the same key. */
export const nameKey = (name: string) => (name.toLowerCase().replace(/(pull|push)[ -]?(up|down)/g, "$1 $2").match(/[a-z]+/g) ?? [])
  .map(w => (w.length > 3 && !w.endsWith("ss") ? w.replace(/s$/, "") : w)).sort().join(" ");
/** Offered in lists and pickers: each name once, the first listed.
 *  The rest stay in EX_MAP so saved programs and history keep working. */
const taken = new Set<string>();
export const SHOWN: Exercise[] = ALL_EXERCISES.filter(e => {
  const key = nameKey(e.name);
  if (!(e.id in ANIMS) || taken.has(key)) return false;
  taken.add(key);
  return true;
});
export const EX_MAP: Record<string, Exercise> = Object.fromEntries(ALL_EXERCISES.map(e => [e.id, e]));
export const MUSCLES: Muscle[] = ["Sinə", "Çiyin", "Kürək", "Biceps", "Triceps", "Ön qol", "Ayaq", "Qarın", "Kardio", "Dartınma"];
