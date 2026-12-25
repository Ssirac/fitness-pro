import { useState } from "react";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { EX_MAP, MUSCLES } from "../data/exercises";
import { BASE } from "../data/program";
import { useStore } from "../store";
import ExerciseImage from "../components/ExerciseImage";
import VideoBadge from "../components/VideoBadge";
import { finder } from "../lib/search";

export default function Gallery({ onOpenEx }: { onOpenEx: (id: string) => void }) {
  useStore(); // re-render when the program changes
  const [q, setQ] = useState(""), [g, setG] = useState<string>("Hamısı");
  const ids = [...new Set(BASE.flatMap(d => d.items.map(i => i.exId)))];
  const EXERCISES = ids.map(i => EX_MAP[i]);
  const found = finder(q);
  const list = EXERCISES.filter(e => (g === "Hamısı" || e.group === g) && found(e));
  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-black">Hərəkət qalereyası</h1><p className="text-mut">Proqramındakı {EXERCISES.length} hərəkət, 3D animasiya və peşəkar izah videoları ilə.</p></header>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-mut" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Hərəkət, əzələ, avadanlıq axtar…" aria-label="Hərəkət axtar" className="w-full rounded-xl border border-line bg-card py-3 pl-10 pr-3 text-sm" /></label>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Əzələ qrupuna görə filtr">
        {["Hamısı", ...MUSCLES.filter(m => EXERCISES.some(e => e.group === m))].map(m => <button key={m} onClick={() => setG(m)} aria-pressed={g === m} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${g === m ? "btn-grad" : "border border-line bg-card text-mut hover:text-tx"}`}>{m}</button>)}
      </div>
      {list.length === 0 ? <p className="rounded-2xl border border-dashed border-line p-10 text-center text-mut">Axtarışa uyğun hərəkət tapılmadı.</p> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e, i) => (
            <motion.button layout key={e.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, .3) }} onClick={() => onOpenEx(e.id)}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card text-left transition hover:border-acc/60">
              <div className="relative w-full"><ExerciseImage ex={e} className="w-full" /><VideoBadge exId={e.id} /></div>
              <div className="p-4"><div className="font-bold">{e.name}</div><div className="mt-1 text-xs text-mut"><span className="text-acc2">{e.group}</span> · {e.target} · {e.equipment}</div></div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
