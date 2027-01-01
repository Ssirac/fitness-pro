import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { useStore } from "../store";
import { useUndo } from "../undo";
import { PLATES } from "../lib/calc";
import { STEPS } from "../lib/load";
import type { Gym } from "../types";

const SIZES = [25, 20, 15, 10, 5, 2.5, 1.25, .5];
const n = (x: number) => String(x).replace(".", ",");
const run = (step: number, to: number) => Array.from({ length: Math.round(to / step) }, (_, i) => Math.round((i + 1) * step * 100) / 100);
const RACKS: [string, number[]][] = [
  ["1 kq-dan bir", run(1, 30)],
  ["2 kq-dan bir", run(2, 40)],
  ["2,5 kq-dan bir", run(2.5, 40)],
  ["1–10, sonra 2,5-dən bir", [...run(1, 10), ...run(2.5, 40).filter(x => x > 10)]]
];
const chip = (on: boolean) => `h-11 min-w-12 rounded-xl border px-2.5 text-sm font-bold tabular-nums transition active:scale-95 ${on ? "btn-grad border-transparent" : "border-line bg-card2 text-mut hover:border-acc"}`;

/** The weights this person's gym has. Advice and the − / + buttons then offer only those. */
export default function GymCard() {
  const { state, dispatch } = useStore(), undo = useUndo();
  const gym = state.prefs.gym, [more, setMore] = useState("");
  const [rack, setRack] = useState<number[]>(() => RACKS.find(([, l]) => (gym?.bells ?? []).every(b => l.includes(b)))?.[1] ?? []); // switched-off sizes stay visible while choosing
  const set = (p: Partial<Gym>) => {
    const next = Object.fromEntries(Object.entries({ ...gym, ...p }).filter(([, v]) => v !== undefined)) as Gym;
    dispatch({ t: "prefs", p: { gym: Object.keys(next).length ? next : undefined } });
  };
  const have = gym?.plates ?? PLATES, bells = gym?.bells ?? [];
  const flip = (list: number[], x: number) => (list.includes(x) ? list.filter(y => y !== x) : [...list, x]).sort((a, b) => a - b);
  const plate = (x: number) => { const l = flip(have, x); if (l.length) set({ plates: l.length === PLATES.length && PLATES.every(p => l.includes(p)) ? undefined : l }); };
  const bell = (l: number[]) => set({ bells: l.length ? l : undefined });
  const add = () => { const x = parseFloat(more.replace(",", ".")); if (x >= .5 && x <= 120) bell([...new Set([...bells, Math.round(x * 100) / 100])].sort((a, b) => a - b)); setMore(""); };
  const clear = () => { dispatch({ t: "prefs", p: { gym: undefined } }); undo("Zalın çəkiləri silindi", () => dispatch({ t: "prefs", p: { gym } })); };
  return (
    <div className="space-y-6">
      <p className="text-sm text-mut">Zalında olanları seç. Çəki təklifləri və − / + düymələri yalnız bu çəkiləri göstərəcək.</p>
      <div>
        <h3 className="mb-2 text-sm font-bold">Ştanqa diskləri (kq)</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ştanqa diskləri">{SIZES.map(x => <button key={x} onClick={() => plate(x)} aria-pressed={have.includes(x)} aria-label={`${n(x)} kq disk`} className={chip(have.includes(x))}>{n(x)}</button>)}</div>
      </div>
      <div>
        <h3 className="text-sm font-bold">Qantellər (bir qantel, kq)</h3>
        <p className="mb-2 mt-0.5 text-xs text-mut">{bells.length ? "Zalında olmayanı söndür." : "Zalındakı düzülüşü seç, sonra olmayanları söndür."}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Qantel düzülüşü">{RACKS.map(([t, l]) => <button key={t} onClick={() => { setRack(l); bell(l); }} className="h-11 rounded-xl border border-line bg-card2 px-3 text-xs font-bold hover:border-acc">{t}</button>)}</div>
        {bells.length > 0 && <>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Zaldakı qantellər">{[...new Set([...rack, ...bells])].sort((a, b) => a - b).map(x => <button key={x} onClick={() => bell(flip(bells, x))} aria-pressed={bells.includes(x)} aria-label={`${n(x)} kq qantel`} className={chip(bells.includes(x))}>{n(x)}</button>)}</div>
          <form onSubmit={e => { e.preventDefault(); add(); }} className="mt-3 flex max-w-xs gap-2">
            <input value={more} onChange={e => setMore(e.target.value)} inputMode="decimal" placeholder="Başqa çəki" aria-label="Başqa qantel çəkisi" className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-card2 px-3 text-tx" />
            <button className="flex h-11 items-center gap-1 rounded-xl border border-line bg-card2 px-3 text-sm font-bold hover:border-acc"><Plus size={16} /> Əlavə et</button>
          </form>
        </>}
      </div>
      <label className="block text-sm font-bold">Maşın və kabel addımı
        <select value={gym?.stack ?? ""} onChange={e => set({ stack: e.target.value ? +e.target.value : undefined })} className="mt-2 h-11 w-full max-w-xs rounded-xl border border-line bg-card2 px-3 font-semibold text-tx"><option value="">Avtomatik (2,5 və ya 5 kq)</option>{STEPS.map(x => <option key={x} value={x}>{n(x)} kq</option>)}</select>
        <span className="mt-1.5 block text-xs font-normal text-mut">Maşınlar fərqlidirsə, məşq zamanı hərəkətin altındakı "Addım" yazısına toxunub ayrıca dəyiş.</span></label>
      {gym && <button onClick={clear} className="flex h-11 items-center gap-2 rounded-xl border border-line bg-card2 px-4 text-sm font-semibold hover:border-acc"><RotateCcw size={16} /> Standart çəkilərə qayıt</button>}
    </div>
  );
}
