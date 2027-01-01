import { useState } from "react";
import { CalendarOff, Trash2 } from "lucide-react";
import { useStore } from "../store";
import { useUndo } from "../undo";
import { fmtDate } from "../lib/date";
import { addDays, daysBetween } from "../lib/days";
import { activePause, ended, pauses, WHY, type Span } from "../lib/pause";
import { iso } from "../lib/progress";
import type { Pause } from "../types";

const field = "mt-1 h-12 w-full rounded-xl border border-line bg-card2 px-3 text-sm text-tx";
export const day = (d: string) => { const [y, m, n] = d.split("-").map(Number); return fmtDate(new Date(y, m - 1, n)); };

/** Ends the running pause, with the way back. */
export function useEndPause() {
  const { state, dispatch } = useStore(), undo = useUndo();
  return (p: Span) => { const old = state.pauses[p.from]; dispatch({ t: "setPause", from: p.from, pause: ended(p) }); undo("Fasilə bitdi", () => dispatch({ t: "setPause", from: p.from, pause: old })); };
}

/** Marks an illness or a holiday so that the streak survives it. */
export default function PauseCard({ onDone }: { onDone?: () => void }) {
  const { state, dispatch } = useStore(), undo = useUndo(), end = useEndPause();
  const today = iso(new Date()), now = activePause(state), list = pauses(state);
  const [why, setWhy] = useState<Pause["why"]>("sick"), [from, setFrom] = useState(today), [to, setTo] = useState("");
  const bad = !from || (to !== "" && to < from);
  const save = () => { if (bad) return; const old = state.pauses[from] ?? null; dispatch({ t: "setPause", from, pause: { why, to: to || null } }); undo("Fasilə qeyd edildi", () => dispatch({ t: "setPause", from, pause: old })); setTo(""); onDone?.(); };
  const drop = (p: Span) => { const old = state.pauses[p.from]; dispatch({ t: "setPause", from: p.from, pause: null }); undo("Fasilə silindi", () => dispatch({ t: "setPause", from: p.from, pause: old })); };
  return (
    <div className="space-y-4">
      <p className="text-sm text-mut">Xəstələnəndə və ya səfərdə olanda qeyd et: ardıcıllıq sayğacın sıfırlanmayacaq. Keçmiş günləri də seçə bilərsən.</p>
      {now ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-acc/10 p-3 text-sm">
          <span><b>Hazırda fasilədəsən: {WHY[now.why].toLowerCase()}</b><span className="block text-xs text-mut">{day(now.from)} tarixindən{now.to ? `, ${day(now.to)} tarixinədək` : ", növbəti məşqədək"}</span></span>
          <button onClick={() => { end(now); onDone?.(); }} className="h-11 rounded-xl btn-grad px-4 text-sm font-bold">Fasiləni bitir</button>
        </div>
      ) : <>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Səbəb">{(Object.keys(WHY) as Pause["why"][]).map(k => <button key={k} onClick={() => setWhy(k)} aria-pressed={why === k} className={`min-h-11 rounded-xl border px-1 py-2 text-xs font-bold sm:text-sm ${why === k ? "btn-grad border-transparent" : "border-line bg-card2"}`}>{WHY[k]}</button>)}</div>
        <div className="grid grid-cols-2 gap-3">
          <label className="min-w-0 text-xs text-mut">İlk gün<input type="date" value={from} min={addDays(today, -365)} max={addDays(today, 60)} onChange={e => setFrom(e.target.value)} className={field} /></label>
          <label className="min-w-0 text-xs text-mut">Son gün (istəyə bağlı)<input type="date" value={to} min={from} onChange={e => setTo(e.target.value)} className={field} /></label>
        </div>
        {bad && from && <p role="alert" className="text-sm font-semibold text-red-400">Son gün ilk gündən əvvəl ola bilməz.</p>}
        <p className="text-xs text-mut">Son günü boş qoysan, fasilə növbəti məşqinlə özü bitəcək.</p>
        <button onClick={save} disabled={bad} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl btn-grad text-sm font-bold disabled:opacity-40"><CalendarOff size={17} /> Fasiləni qeyd et</button>
      </>}
      {list.length > 0 && <ul className="divide-y divide-line" aria-label="Fasilələr">{list.slice(0, 10).map(p => (
        <li key={p.from} className="flex items-center justify-between gap-3 py-2 text-sm">
          <span><b>{WHY[p.why]}</b><span className="block text-xs text-mut">{day(p.from)}{p.to ? p.to > p.from ? ` – ${day(p.to)} · ${daysBetween(p.from, p.to) + 1} gün` : " · 1 gün" : " – davam edir"}</span></span>
          <button onClick={() => drop(p)} aria-label={`${day(p.from)} fasiləsini sil`} className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card2 text-mut hover:text-red-400"><Trash2 size={16} /></button>
        </li>))}</ul>}
    </div>
  );
}
