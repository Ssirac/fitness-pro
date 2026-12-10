import { useState } from "react";
import { Copy, Pencil, Play, Plus, Share2, Trash2 } from "lucide-react";
import { BASE, customActive, EXTRA_DAY, EXTRA_ID, PROGRAM } from "../data/program";
import { EX_MAP } from "../data/exercises";
import type { AppState, Program } from "../types";
import { decodeProgram, newId, shareLink } from "../lib/share";
import { same } from "../lib/merge";
import { useStore } from "../store";
import ProgramEditor from "../components/ProgramEditor";

const btn = "flex items-center gap-2 rounded-xl border border-line bg-card2 px-3 py-2 text-xs font-semibold hover:border-acc disabled:opacity-40";

/** The weekly program as it is trained now, including added exercises and supersets. */
function weekly(state: AppState): Program {
  if (customActive()) return {
    id: "weekly", name: (state.program?.name || "Həftəlik proqramım").slice(0, 40),
    days: PROGRAM.map(d => ({ name: `${d.name} · ${d.focus}`.slice(0, 30), items: d.items }))
  };
  return {
    id: "weekly", name: "Həftəlik proqramım",
    days: BASE.map(d => ({
      name: `${d.label} · ${d.focus}`.slice(0, 30),
      items: [...d.items.map((i, n) => ({ ...i, uid: `w-${d.id}-${n}`, ss: state.mainSS[d.id]?.[String(n)] })), ...(state.custom[d.id] ?? [])]
    }))
  };
}

export default function Programs({ onStart }: { onStart: () => void }) {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState<Program | null>(null);
  const [pending, setPending] = useState(""); // key of a button waiting for a second tap
  const [msg, setMsg] = useState("");
  const [paste, setPaste] = useState("");
  const [link, setLink] = useState("");
  const mine = Object.values(state.programs);
  const save = (p: Program) => dispatch({ t: "saveProgram", program: p });
  const copyOf = (p: Program): Program => ({ id: newId("g"), name: `${p.name} (surət)`.slice(0, 40), days: p.days.map(d => ({ name: d.name, items: d.items.map(i => ({ ...i, uid: newId() })) })) });

  const share = async (p: Program) => {
    const url = shareLink(p);
    setLink("");
    if (navigator.share) {
      try { await navigator.share({ title: p.name, url }); return; }
      catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setMsg("Link kopyalandı. İstədiyin adama göndər."); }
    catch { setMsg("Linki aşağıdan seçib kopyala."); setLink(url); }
  };

  const start = (p: Program, n: number) => {
    const items = p.days[n].items, key = `${p.id}:${n}`;
    if (EXTRA_DAY.items.length && !same(EXTRA_DAY.items, items) && pending !== key) { setPending(key); return; }
    dispatch({ t: "setItems", dayId: EXTRA_ID, items: items.map(i => ({ ...i })) });
    onStart();
  };

  const add = () => {
    const p = decodeProgram(paste);
    if (!p) { setMsg("Bu link proqram linki deyil."); return; }
    save(p); setPaste(""); setMsg(`"${p.name}" proqramlarına əlavə edildi.`);
  };

  const card = (p: Program, own: boolean) => (
    <article key={p.id} className="rounded-2xl border border-line bg-card p-4">
      <h2 className="break-words text-lg font-extrabold">{p.name}</h2>
      <div className="text-xs text-mut">{p.days.length} gün · {p.days.reduce((n, d) => n + d.items.length, 0)} hərəkət</div>
      <div className="mt-3 space-y-2">
        {p.days.map((d, n) => (
          <details key={n} className="rounded-xl border border-line bg-card2 p-3">
            <summary className="cursor-pointer text-sm font-semibold">{d.name} <span className="text-mut">({d.items.length})</span></summary>
            <ul className="mt-2 space-y-1 text-sm text-mut">{d.items.map(i => <li key={i.uid} className="flex justify-between gap-2"><span className="min-w-0 truncate">{EX_MAP[i.exId]?.name ?? i.exId}</span><span className="shrink-0">{i.sets} × {i.reps}</span></li>)}</ul>
            {own && <button onClick={() => start(p, n)} className="mt-3 flex items-center gap-2 rounded-xl btn-grad px-4 py-2 text-xs font-bold"><Play size={14} /> {pending === `${p.id}:${n}` ? "Əlavə məşqdəki siyahı əvəz olunsun?" : "Bu günü məşq et"}</button>}
          </details>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={btn} onClick={() => void share(p)}><Share2 size={14} /> Paylaş</button>
        {own ? (
          <>
            <button className={btn} onClick={() => setEditing(p)}><Pencil size={14} /> Düzəliş et</button>
            <button className={`${btn} text-red-400`} onClick={() => { if (pending !== p.id) { setPending(p.id); return; } dispatch({ t: "deleteProgram", id: p.id }); }}><Trash2 size={14} /> {pending === p.id ? "Əminsən?" : "Sil"}</button>
          </>
        ) : <button className={btn} onClick={() => { save(copyOf(p)); setMsg("Surəti proqramlarına əlavə edildi, onu dəyişə bilərsən."); }}><Copy size={14} /> Surətini çıxar</button>}
      </div>
    </article>
  );

  return (
    <div className="space-y-5">
      <header><h1 className="text-3xl font-black">Proqramlarım</h1><p className="text-mut">Öz məşq proqramlarını qur və linklə başqaları ilə paylaş. Linkdə yalnız hərəkətlər, setlər və adlar gedir.</p></header>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setEditing({ id: newId("g"), name: "", days: [{ name: "Gün 1", items: [] }] })} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold"><Plus size={16} /> Yeni proqram</button>
        <button className={btn} disabled={!EXTRA_DAY.items.length || mine.length >= 30} onClick={() => { save(copyOf({ id: "x", name: "Əlavə məşqim", days: [{ name: "Gün 1", items: EXTRA_DAY.items }] })); setMsg("Əlavə məşqdəki siyahı proqram kimi saxlandı."); }}><Copy size={14} /> Əlavə məşqi proqram kimi saxla</button>
      </div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); add(); }}>
        <input value={paste} onChange={e => setPaste(e.target.value)} placeholder="Sənə göndərilən linki bura yapışdır" aria-label="Proqram linki" className="min-w-0 flex-1 rounded-xl border border-line bg-card px-3 py-2.5 text-sm" />
        <button disabled={!paste.trim()} className={btn}>Əlavə et</button>
      </form>
      {msg && <p role="status" className="rounded-xl border border-acc/40 bg-acc/10 p-3 text-sm">{msg}</p>}
      {link && <textarea readOnly value={link} onFocus={e => e.target.select()} aria-label="Paylaşma linki" rows={3} className="w-full break-all rounded-xl border border-line bg-card2 p-3 text-xs" />}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {mine.map(p => card(p, true))}
        {card(weekly(state), false)}
      </div>
      {editing && <ProgramEditor initial={editing} onClose={() => setEditing(null)} onSave={p => { save(p); setEditing(null); }} />}
    </div>
  );
}
