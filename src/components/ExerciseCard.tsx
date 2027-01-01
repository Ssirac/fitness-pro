import { ArrowDown, ArrowUp, CheckCheck, Info, Link2, Link2Off, NotebookPen, Play, Replace, RotateCcw, Target, TrendingDown, Trophy, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DayPlan, Exercise, PlanItem } from "../types";
import { useStore } from "../store";
import { getLog, ik, slot } from "../lib/progress";
import ExerciseImage from "./ExerciseImage";
import { youtubeOf } from "../data/youtube";
import { useRest } from "../rest";
import { bestWeight, entries } from "../lib/records";
import { isTimed } from "../lib/kind";
import { doneSets, finishSets, setRows, suggest, updateSet } from "../lib/sets";
import { goalOf, plateau } from "../lib/motivation";
import { advise } from "../lib/advice";
import { layoff } from "../lib/layoff";
import { assisted, kg } from "../lib/load";
import { logsBack, useUndo } from "../undo";
import SetRows from "./SetRows";
import Tick from "./Tick";
import type { SetEntry } from "../types";

interface Props { ex: Exercise; item: PlanItem; day: DayPlan; index: number; wk: string; onOpen: (id: string) => void; onRemove?: () => void; onMove?: (dir: -1 | 1) => void; ssLabel?: string; canLink?: boolean; linked?: boolean; onLink?: () => void; restOnDone?: boolean; onSwap?: () => void; swappedFrom?: string; onUnswap?: () => void; }

export default function ExerciseCard({ ex, item, day, index, wk, onOpen, onRemove, onMove, ssLabel, canLink, linked, onLink, restOnDone = true, onSwap, swappedFrom, onUnswap }: Props) {
  const { state, dispatch } = useStore();
  const rest = useRest(), undo = useUndo();
  const [showNote, setShowNote] = useState(false);
  const note = state.notes[ex.id] ?? "";
  const log = getLog(state, wk, day.id, ex.id, ik(item, index));
  const key = slot(day.id, ex.id, ik(item, index));
  const def = state.weights[ex.id];
  const skip = `${wk}|${key}`;
  const [last = null, prev] = entries(state, ex.id, skip), best = bestWeight(state, ex.id, skip);
  const isPR = log.done && !!log.weight && best > 0 && log.weight > best;
  const restSec = state.restBy[ex.id];
  const timed = isTimed(ex.group);
  const patch = (p: Partial<typeof log>) => dispatch({ t: "patchLog", wk, key, patch: p });

  const lastAt = last?.at, prevAt = prev?.at;
  const { away, back } = useMemo(() => ({ away: lastAt ? layoff(state, lastAt, Date.now()) : null, back: !!lastAt && !!prevAt && !!layoff(state, prevAt, lastAt) }), [state.logs, state.pauses, lastAt, prevAt]);
  const tip = timed || log.done ? null : advise(ex, last, item.reps, { gym: state.prefs.gym, away, before: back ? prev.weight : null });
  const goal = timed ? null : goalOf(state, ex.id);
  const stuck = !timed && !log.done && tip?.kind !== "up" && tip?.kind !== "back" ? plateau(state, ex.id) : null;
  const rows = setRows(log, item.sets), usual = log.weight ?? last?.weight ?? def ?? null;
  const usualReps = last?.reps ?? (/^\d+$/.test(item.reps) ? Number(item.reps) : null);
  const onSet = (i: number, change: Partial<SetEntry>) => {
    const next = updateSet({ ...log, detail: rows }, i, change, item.sets, Date.now());
    patch(next);
    if (next.weight) dispatch({ t: "setWeight", exId: ex.id, v: next.weight });
    // rest after every finished set; inside a superset only the last exercise of the group rests
    if (change.done && state.prefs.autoRest && restOnDone) rest.start(restSec);
  };

  // puts the advised weight into every set that is still open
  const takeTip = () => patch({ detail: rows.map(r => (r.done ? r : { ...r, w: tip!.weight })) });
  const tipOpen = !!tip && tip.weight > 0 && rows.some((_, i) => !rows[i].done && suggest(rows, i, last?.sets, usual, usualReps).w !== tip.weight);

  const toggle = () => {
    if (log.done) undo(`${ex.name}: işarə silindi`, () => dispatch(logsBack(state, wk, [key])));
    if (log.done) return patch({ done: false, ...(timed ? {} : { detail: rows.map(x => ({ ...x, done: false })) }) });
    if (timed) patch({ done: true, at: Date.now(), sets: item.sets });
    else {
      const detail = finishSets(rows, last?.sets, usual, usualReps), i = detail.length - 1;
      const next = updateSet({ ...log, detail }, i, detail[i], item.sets, Date.now());
      patch(next);
      if (next.weight) dispatch({ t: "setWeight", exId: ex.id, v: next.weight });
    }
    if (state.prefs.autoRest && restOnDone) rest.start(restSec);
  };

  return (
    <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className={`group overflow-hidden rounded-2xl border bg-card transition duration-200 hover:shadow-xl hover:shadow-black/20 ${log.done ? "border-acc/70" : "border-line hover:border-acc/60"}`}>
      <button onClick={() => onOpen(ex.id)} className="relative block w-full text-left" aria-label={`${ex.name} haqqında ətraflı`}>
        <ExerciseImage ex={ex} className="w-full" />
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5">
          {ssLabel && <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-black text-black">Superset {ssLabel}</span>}
          {youtubeOf(ex.id) && <span className="flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white"><Play size={11} fill="currentColor" /> Video</span>}
        </span>
        <span className="absolute left-3 top-3 grid h-7 min-w-7 place-items-center rounded-full bg-black/70 px-2 text-xs font-bold text-white">{index + 1}</span>
        <span className="absolute right-3 top-3 rounded-full btn-grad px-3 py-1 text-xs font-bold">{item.sets} × {item.reps}</span>
        <span className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white opacity-90"><Info size={16} /></span>
        <AnimatePresence initial={false}>{log.done && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-acc/25"><motion.span initial={{ scale: .4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 18 }} className="grid h-14 w-14 place-items-center rounded-full btn-grad"><Tick on size={30} /></motion.span></motion.span>}</AnimatePresence>
      </button>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-bold leading-tight">{ex.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-full bg-acc/20 px-2 py-0.5 font-semibold text-acc2">{ex.target}</span>
            <span className="text-mut">{ex.equipment}</span>
          </div>
          {swappedFrom && <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-card2 px-3 py-1.5 text-xs text-mut"><span className="min-w-0">Bu həftə <b className="text-tx">{swappedFrom}</b> yerinə</span>{onUnswap && <button onClick={onUnswap} className="flex shrink-0 items-center gap-1 font-bold text-acc2"><Undo2 size={13} /> Qaytar</button>}</div>}
        </div>
        {!timed && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mut" aria-live="polite">
          {last ? <span>Keçən dəfə: <b className="text-tx">{last.weight} kq{last.reps ? ` × ${last.reps} təkrar` : ""}</b></span> : <span>Bu hərəkəti ilk dəfə qeyd edirsən</span>}
          {best > 0 && <span>Rekord: <b className="text-tx">{best} kq</b></span>}
          {isPR && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 font-bold text-amber-400"><Trophy size={12} /> Yeni rekord!</span>}
        </div>}
        {goal && goal.best > 0 && <p className="flex items-center gap-1.5 text-xs text-mut"><Target size={13} className="text-acc2" /> {goal.left ? <>Hədəf {goal.target} kq, <b className="text-tx">{goal.left} kq qalıb</b></> : <b className="text-emerald-400">Hədəfə çatdın: {goal.target} kq</b>}</p>}
        {stuck && <p className="flex gap-2 rounded-xl bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-400"><TrendingDown size={15} className="mt-px shrink-0" /><span>Son 3 məşq həftəsində artım yoxdur. Bu həftə {stuck.lighter} kq ilə yüngül işlə, gələn həftə yenidən {stuck.weight} kq-dan yuxarı cəhd et.</span></p>}
        {tip && !stuck && (
          <div className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs font-semibold ${tip.kind === "up" ? "bg-emerald-500/15 text-emerald-400" : tip.kind === "down" || tip.kind === "back" ? "bg-amber-400/15 text-amber-400" : "bg-card2 text-tx"}`}>
            <p>{tip.text}</p>
            {tipOpen && <button onClick={takeTip} aria-label={`${ex.name}: qalan setlərə ${kg(tip.weight)} yaz`} className="h-11 shrink-0 rounded-lg border border-current px-3 font-bold">{kg(tip.weight)} yaz</button>}
          </div>)}
        {assisted(ex.id) && <p className="text-xs text-mut">Burada çəki köməkçi yükdür: azaldıqca hərəkət çətinləşir.</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-mut">İstirahət
            <select value={restSec ?? ""} onChange={e => dispatch({ t: "setRest", exId: ex.id, sec: e.target.value ? +e.target.value : null })} aria-label={`${ex.name} istirahət müddəti`}
              className="rounded-lg border border-line bg-card2 px-2 py-1 text-[11px] text-tx">
              <option value="">standart</option>{[30, 45, 60, 90, 120, 180].map(n => <option key={n} value={n}>{n >= 120 ? n / 60 + " dəq" : n + " san"}</option>)}</select></label>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {onSwap && !log.done && !doneSets(log).length && <button onClick={onSwap} aria-label={`${ex.name} hərəkətini başqası ilə əvəz et`} className="flex h-7 items-center gap-1 rounded-lg border border-line bg-card2 px-2 text-[11px] font-semibold text-mut hover:text-tx"><Replace size={13} /> Əvəz et</button>}
            {onMove && <><button onClick={() => onMove(-1)} aria-label={`${ex.name} yuxarı`} className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-card2 text-mut hover:text-tx"><ArrowUp size={14} /></button>
              <button onClick={() => onMove(1)} aria-label={`${ex.name} aşağı`} className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-card2 text-mut hover:text-tx"><ArrowDown size={14} /></button></>}
            {onLink && canLink && <button onClick={onLink} aria-pressed={linked} aria-label={linked ? `${ex.name} növbəti hərəkətlə superset-i ayır` : `${ex.name} növbəti hərəkətlə superset et`}
              className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold ${linked ? "border-amber-400/60 bg-amber-400/15 text-amber-400" : "border-line bg-card2 text-mut hover:text-tx"}`}>{linked ? <Link2Off size={13} /> : <Link2 size={13} />}{linked ? "Ayır" : "Superset"}</button>}
            {onRemove && <button onClick={onRemove} className="text-xs font-semibold text-red-400 hover:underline">Çıxar</button>}
          </div>
        </div>
        {timed ? (
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-mut">Hədəf: <span className="text-tx">{item.sets} × {item.reps}</span></div>
            <button onClick={toggle} role="checkbox" aria-checked={log.done} aria-label={`${ex.name} tamamlandı kimi işarələ`}
              className={`grid h-11 w-11 place-items-center rounded-xl border transition ${log.done ? "btn-grad border-transparent" : "border-line bg-card2 text-mut hover:border-acc"}`}><Tick on={log.done} /></button>
          </div>
        ) : <SetRows ex={ex} rows={rows} last={last?.sets} weight={usual} reps={usualReps} unit={/san/.test(item.reps) || ex.id === "plank" ? "Saniyə" : "Təkrar"} target={item.reps.replace(/ ?san/, "")} onSet={onSet} />}
        <div className="flex gap-2">
          {!timed && <button onClick={toggle} className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${log.done ? "border-line bg-card2 text-mut hover:text-tx" : "border-acc/50 bg-acc/10 text-acc2 hover:bg-acc/25"}`}>
            {log.done ? <><RotateCcw size={14} /> İşarəni sil</> : <><CheckCheck size={15} /> Hamısı tamamlandı</>}</button>}
          <button onClick={() => setShowNote(v => !v)} aria-expanded={showNote} className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-card2 py-2.5 text-xs font-semibold hover:text-tx ${note ? "text-acc2" : "text-mut"}`}>
            <NotebookPen size={14} /> {note ? "Qeydim" : "Qeyd əlavə et"}</button>
        </div>
        {showNote && <textarea value={note} maxLength={300} rows={2} aria-label={`${ex.name} üçün qeyd`} placeholder="məs. oturacaq 4-cü pillə, dar tutuş" onChange={e => dispatch({ t: "setNote", exId: ex.id, text: e.target.value })} className="w-full rounded-xl border border-line bg-card2 px-3 py-2 text-sm text-tx" />}
      </div>
    </motion.article>
  );
}
