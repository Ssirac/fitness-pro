import { useState } from "react";
import { useStore } from "../store";
import { EX_MAP } from "../data/exercises";
import { fmtDate } from "../lib/date";
import { isTimed } from "../lib/kind";
import { pastKeys, pastPlan, pastTime, pastTotals } from "../lib/past";
import { getLog, type HistoryEntry } from "../lib/progress";
import { fmtKg, fmtMinutes } from "../lib/report";
import { setRows, updateSet } from "../lib/sets";
import type { Log, SetEntry } from "../types";
import SetRows from "./SetRows";
import Sheet from "./Sheet";
import Tick from "./Tick";

/** One finished workout with every set, open for corrections. The day and time it was done stay the same. */
export default function SessionSheet({ entry, onClose, onOpenEx }: { entry: HistoryEntry; onClose: () => void; onOpenEx: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const [keys] = useState(() => pastKeys(state, entry)); // fixed while open: an exercise does not vanish when its last set is unticked
  const logs = keys.map((k): [string, Log] => { const [d, i, ex] = k.split(":"); return [k, getLog(state, entry.wk, d, ex, i)]; });
  const sum = pastTotals(entry, logs);
  const patch = (key: string, p: Partial<Log>) => dispatch({ t: "patchLog", wk: entry.wk, key, patch: p });
  return (
    <Sheet title={entry.day.focus} hint={`${entry.day.label} · ${fmtDate(entry.date, true)}`} onClose={onClose}>
      <dl className="grid grid-cols-3 gap-2">
        {([["Set", String(sum.sets)], ["Həcm", fmtKg(sum.volume)], ["Müddət", sum.minutes ? fmtMinutes(sum.minutes) : "—"]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-card2 px-3 py-2"><dt className="text-[11px] text-mut">{k}</dt><dd className="truncate text-base font-black">{v}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-mut">Rəqəmi dəyiş, dərhal yadda qalır. Rekordlar və qrafiklər də yenilənir.</p>
      <ul className="mt-2 divide-y divide-line">
        {logs.map(([key, log]) => {
          const ex = EX_MAP[key.split(":")[2]], { count, reps } = pastPlan(entry, key, log), rows = setRows(log, count);
          const onSet = (i: number, change: Partial<SetEntry>) => patch(key, updateSet({ ...log, detail: rows }, i, change, count, pastTime(entry, log)));
          return (
            <li key={key} className="py-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <button onClick={() => onOpenEx(ex.id)} className="min-w-0 py-1 text-left font-bold hover:text-acc2">{ex.name}</button>
                {isTimed(ex.group) && <button onClick={() => patch(key, { done: !log.done })} role="checkbox" aria-checked={log.done} aria-label={`${ex.name} tamamlandı`} className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border ${log.done ? "btn-grad border-transparent" : "border-line bg-card2 text-mut"}`}><Tick on={log.done} /></button>}
              </div>
              {!isTimed(ex.group) && <SetRows past ex={ex} rows={rows} unit={/san/.test(reps) || ex.id === "plank" ? "Saniyə" : "Təkrar"} target={reps.replace(/ ?san/, "") || "—"} onSet={onSet} />}
            </li>);
        })}
      </ul>
    </Sheet>
  );
}
