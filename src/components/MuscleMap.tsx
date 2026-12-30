import { useState } from "react";
import Model, { type IExerciseData, type Muscle as BodyPart } from "react-body-highlighter";
import { PersonStanding } from "lucide-react";
import { EX_MAP, SHOWN } from "../data/exercises";
import { PROGRAM } from "../data/program";
import { BODY_PARTS, level, weeklySets } from "../lib/muscles";
import { weekDone, weekKey } from "../lib/progress";
import { useStore } from "../store";
import ExerciseImage from "./ExerciseImage";

const COLORS = ["#8f4a45", "#c2453a", "#ef4b3c", "#f59e0b"]; // light, medium, heavy, selected

/** Front and back of the body, shaded by the week's sets. Tapping a muscle lists its animated exercises. */
export default function MuscleMap({ onOpenEx }: { onOpenEx: (id: string) => void }) {
  const [picked, setPicked] = useState<BodyPart | null>(null);
  const [n, setN] = useState(8);
  const { state } = useStore();
  const sets = weeklySets(PROGRAM, EX_MAP);
  const done = weeklySets([{ items: weekDone(state, weekKey()) }], EX_MAP);
  const data: IExerciseData[] = (Object.keys(BODY_PARTS) as BodyPart[]).flatMap(m => {
    const frequency = m === picked ? 4 : sets[m] ? level(sets[m]!) : 0;
    return frequency ? [{ name: BODY_PARTS[m]!.label, muscles: [m], frequency }] : [];
  });
  const pick = (m: BodyPart) => { if (BODY_PARTS[m]) { setPicked(m); setN(8); } };
  const list = picked ? SHOWN.filter(BODY_PARTS[picked]!.match) : [];

  return (
    <section className="rounded-3xl border border-line bg-card p-5" aria-label="Əzələ xəritəsi">
      <h2 className="flex items-center gap-2 text-lg font-bold"><PersonStanding size={20} className="text-acc2" /> Əzələ xəritəsi</h2>
      <p className="text-xs text-mut">Əzələyə toxun, hərəkətləri açılsın. Rəng bu həftəki proqramın yükünü göstərir: tünddən parlaq qırmızıya.</p>
      <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-4">
        {(["anterior", "posterior"] as const).map(type => (
          <figure key={type} className="text-center">
            <Model type={type} data={data} bodyColor="#5b6068" highlightedColors={COLORS} onClick={s => { if (s) pick(s.muscle); }} svgStyle={{ cursor: "pointer" }} />
            <figcaption className="mt-1 text-xs text-mut">{type === "anterior" ? "Öndən" : "Arxadan"}</figcaption>
          </figure>
        ))}
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto" role="group" aria-label="Əzələ seç">
        {(Object.keys(BODY_PARTS) as BodyPart[]).map(m => <button key={m} onClick={() => pick(m)} aria-pressed={picked === m} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${picked === m ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{BODY_PARTS[m]!.label}</button>)}
      </div>
      {picked && (
        <div className="mt-4" role="region" aria-label={`${BODY_PARTS[picked]!.label} hərəkətləri`}>
          <h3 className="font-bold">{BODY_PARTS[picked]!.label} <span className="text-sm font-semibold text-mut">· {list.length} hərəkət</span></h3>
          <dl className="mb-4 mt-2 grid grid-cols-2 gap-3 sm:max-w-sm">
            {([["Proqramda", sets[picked] ?? 0], ["Bu həftə edilib", done[picked] ?? 0]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-card2 px-3 py-2"><dt className="text-[11px] text-mut">{k}</dt><dd className="text-lg font-black">{v} set</dd></div>)}
          </dl>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {list.slice(0, n).map(e => (
              <li key={e.id} className="overflow-hidden rounded-2xl border border-line bg-card2">
                <button onClick={() => onOpenEx(e.id)} className="block w-full text-left" aria-label={`${e.name} haqqında ətraflı`}>
                  <ExerciseImage ex={e} className="w-full" />
                  <span className="block p-2.5"><span className="block text-sm font-bold leading-tight">{e.name}</span><span className="mt-0.5 block text-xs text-mut">{e.equipment}</span></span>
                </button>
              </li>
            ))}
          </ul>
          {list.length > n && <div className="mt-4 text-center"><button onClick={() => setN(v => v + 12)} className="rounded-xl border border-acc/50 bg-acc/10 px-5 py-2.5 text-sm font-bold text-acc2">Daha çox göstər · {list.length - n} qalıb</button></div>}
        </div>
      )}
    </section>
  );
}
