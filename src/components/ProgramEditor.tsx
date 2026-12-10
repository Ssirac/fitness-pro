import { useState } from "react";
import { ArrowUp, Plus, Search, Trash2, X } from "lucide-react";
import { ALL_EXERCISES, EX_MAP } from "../data/exercises";
import type { PlanItem, Program } from "../types";
import { defaultReps } from "../lib/kind";
import { newId } from "../lib/share";

const field = "rounded-xl border border-line bg-card2 px-3 py-2 text-sm text-tx";

export default function ProgramEditor({ initial, onSave, onClose }: { initial: Program; onSave: (p: Program) => void; onClose: () => void }) {
  const [p, setP] = useState<Program>(() => structuredClone(initial));
  const [at, setAt] = useState(0);
  const [q, setQ] = useState("");
  const day = p.days[at];
  const setDay = (patch: Partial<typeof day>) => setP(x => ({ ...x, days: x.days.map((d, i) => (i === at ? { ...d, ...patch } : d)) }));
  const setItem = (uid: string, patch: Partial<PlanItem>) => setDay({ items: day.items.map(i => (i.uid === uid ? { ...i, ...patch } : i)) });
  const up = (i: number) => { const items = [...day.items]; [items[i - 1], items[i]] = [items[i], items[i - 1]]; setDay({ items }); };
  const term = q.trim().toLowerCase();
  const found = term.length < 2 ? [] : ALL_EXERCISES.filter(e => (e.name + e.group + e.target).toLowerCase().includes(term)).slice(0, 8);
  const total = p.days.reduce((n, d) => n + d.items.length, 0);

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-black/70 backdrop-blur-sm sm:p-6">
      <div role="dialog" aria-modal="true" aria-label="Proqramı düzəlt" className="mx-auto min-h-full w-full max-w-xl space-y-4 border-line bg-card p-4 sm:min-h-0 sm:rounded-3xl sm:border sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Proqram</h2>
          <button onClick={onClose} aria-label="Bağla" className="grid h-9 w-9 place-items-center rounded-lg bg-card2"><X size={18} /></button>
        </div>
        <input value={p.name} maxLength={40} onChange={e => setP({ ...p, name: e.target.value })} aria-label="Proqramın adı" placeholder="Proqramın adı" className={`${field} w-full`} />
        <div className="flex flex-wrap gap-2">
          {p.days.map((d, i) => <button key={i} onClick={() => setAt(i)} aria-pressed={at === i} className={`rounded-full px-4 py-2 text-sm font-semibold ${at === i ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{d.name || `Gün ${i + 1}`}</button>)}
          {p.days.length < 7 && <button onClick={() => { setP({ ...p, days: [...p.days, { name: `Gün ${p.days.length + 1}`, items: [] }] }); setAt(p.days.length); }} className="flex items-center gap-1 rounded-full border border-dashed border-line px-4 py-2 text-sm font-semibold text-mut"><Plus size={14} /> Gün</button>}
        </div>
        <div className="flex gap-2">
          <input value={day.name} maxLength={30} onChange={e => setDay({ name: e.target.value })} aria-label="Günün adı" className={`${field} min-w-0 flex-1`} />
          {p.days.length > 1 && <button onClick={() => { setP({ ...p, days: p.days.filter((_, i) => i !== at) }); setAt(Math.max(0, at - 1)); }} aria-label="Günü sil" className={`${field} text-red-400`}><Trash2 size={16} /></button>}
        </div>

        <ul className="space-y-2">
          {day.items.map((it, i) => (
            <li key={it.uid} className="rounded-xl border border-line bg-card2 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-sm font-semibold">{EX_MAP[it.exId]?.name ?? it.exId}</span>
                <span className="flex shrink-0 gap-3 text-mut">
                  {i > 0 && <button onClick={() => up(i)} aria-label="Yuxarı"><ArrowUp size={16} /></button>}
                  <button onClick={() => setDay({ items: day.items.filter(x => x.uid !== it.uid) })} aria-label="Çıxar" className="hover:text-red-400"><X size={16} /></button>
                </span>
              </div>
              <div className="mt-2 flex gap-2">
                <select value={it.sets} onChange={e => setItem(it.uid!, { sets: +e.target.value })} aria-label="Set sayı" className={field}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} set</option>)}</select>
                <input value={it.reps} maxLength={14} onChange={e => setItem(it.uid!, { reps: e.target.value })} aria-label="Təkrar" className={`${field} min-w-0 flex-1`} />
              </div>
            </li>
          ))}
        </ul>

        {day.items.length < 30 && (
          <div>
            <label className="relative block"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mut" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Hərəkət axtar və əlavə et…" aria-label="Hərəkət axtar" className={`${field} w-full pl-9`} /></label>
            {found.map(e => (
              <button key={e.id} onClick={() => { setDay({ items: [...day.items, { uid: newId(), exId: e.id, sets: 3, reps: defaultReps(e.group), section: e.group === "Qarın" ? "abs" : "main" }] }); setQ(""); }}
                className="mt-1 flex w-full items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-left text-sm hover:border-acc">
                <span className="min-w-0 truncate">{e.name}</span><span className="shrink-0 text-xs text-mut">{e.group}</span>
              </button>
            ))}
            {term.length >= 2 && found.length === 0 && <p className="mt-2 text-sm text-mut">Tapılmadı.</p>}
          </div>
        )}

        <button disabled={!total || !p.name.trim()} onClick={() => onSave({ ...p, name: p.name.trim(), days: p.days.filter(d => d.items.length) })} className="w-full rounded-2xl btn-grad py-3.5 font-bold disabled:opacity-40">Yadda saxla</button>
      </div>
    </div>
  );
}
