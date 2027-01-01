import { useState } from "react";
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trash2 } from "lucide-react";
import { useStore } from "../store";
import { useUndo } from "../undo";
import { iso } from "../lib/progress";
import type { BodyEntry } from "../types";

const FIELDS: { k: keyof BodyEntry; label: string; unit: string }[] = [
  { k: "weight", label: "Çəki", unit: "kq" }, { k: "chest", label: "Sinə", unit: "sm" }, { k: "waist", label: "Bel", unit: "sm" },
  { k: "arm", label: "Qol", unit: "sm" }, { k: "thigh", label: "Bud", unit: "sm" }
];
const tip = { contentStyle: { background: "var(--card2)", border: "1px solid var(--line)", borderRadius: 12 } };
const parse = (v: string): number | undefined => { const n = parseFloat(v.replace(",", ".")); return v.trim() === "" || isNaN(n) || n <= 0 || n > 999 ? undefined : n; };

export default function BodyCard() {
  const { state, dispatch } = useStore(), undo = useUndo();
  const [date, setDate] = useState(iso(new Date()));
  const cur = state.body[date] ?? {};
  const [draft, setDraft] = useState<Record<string, string>>({});
  const val = (k: keyof BodyEntry) => draft[k] ?? (cur[k] !== undefined ? String(cur[k]) : "");
  const dates = Object.keys(state.body).sort();
  const series = dates.filter(d => state.body[d].weight !== undefined).map(d => ({ d: d.slice(5), kg: state.body[d].weight }));

  const save = () => {
    const e: BodyEntry = {};
    FIELDS.forEach(f => { const n = parse(val(f.k)); if (n !== undefined) e[f.k] = n; });
    dispatch({ t: "setBody", date, entry: Object.keys(e).length ? e : null }); setDraft({});
  };
  const pick = (d: string) => { setDate(d); setDraft({}); };

  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h2 className="mb-4 font-bold">Bədən ölçüləri</h2>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <label className="text-[11px] text-mut sm:col-span-3 lg:col-span-1">Tarix
          <input type="date" value={date} max={iso(new Date())} onChange={e => e.target.value && pick(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2 text-sm text-tx" /></label>
        {FIELDS.map(f => (
          <label key={f.k} className="text-[11px] text-mut">{f.label} ({f.unit})
            <input type="number" inputMode="decimal" min={0} step={0.1} value={val(f.k)} onChange={e => setDraft(d => ({ ...d, [f.k]: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2 text-sm font-semibold text-tx" /></label>
        ))}
      </div>
      <button onClick={save} className="mt-4 rounded-xl btn-grad px-5 py-2.5 text-sm font-bold">Yadda saxla</button>

      {series.length > 1 && (
        <div className="mt-5 h-48"><ResponsiveContainer width="100%" height="100%"><LineChart data={series} margin={{ left: -10 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="d" stroke="var(--mut)" fontSize={11} tickLine={false} /><YAxis domain={["auto", "auto"]} stroke="var(--mut)" fontSize={11} tickLine={false} />
          <Tooltip {...tip} formatter={(v) => [`${v} kq`, "Çəki"]} />
          <Line type="monotone" dataKey="kg" stroke="#E5483B" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div>
      )}
      {dates.length > 0 && (
        <ul className="mt-4 divide-y divide-line text-sm">
          {[...dates].reverse().slice(0, 6).map(d => (
            <li key={d} className="flex items-center justify-between gap-3 py-2">
              <button onClick={() => pick(d)} className="text-left"><span className="font-semibold">{d}</span>
                <span className="ml-2 text-xs text-mut">{FIELDS.filter(f => state.body[d][f.k] !== undefined).map(f => `${f.label} ${state.body[d][f.k]}${f.unit}`).join(" · ")}</span></button>
              <button onClick={() => { const entry = state.body[d]; dispatch({ t: "setBody", date: d, entry: null }); undo("Ölçü silindi", () => dispatch({ t: "setBody", date: d, entry })); }} aria-label={`${d} qeydini sil`} className="text-mut hover:text-red-400"><Trash2 size={15} /></button>
            </li>))}
        </ul>
      )}
    </section>
  );
}
