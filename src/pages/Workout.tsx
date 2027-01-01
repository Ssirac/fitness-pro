import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Save, Trash2, Target } from "lucide-react";
import { EXTRA_DAY, PROGRAM } from "../data/program";
import { EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { currentDay, dayIn, dayStats, getLog, ik, slot, weekKey } from "../lib/progress";
import ExerciseCard from "../components/ExerciseCard";
import SwapSheet from "../components/SwapSheet";
import ProgressRing from "../components/ProgressRing";
import Bar from "../components/Bar";
import WorkoutTimer from "../components/WorkoutTimer";
import { doneSets } from "../lib/sets";
import type { PlanItem } from "../types";
import { itemsBack, logsBack, useRemoveItem, useUndo } from "../undo";
import { sessionSummary } from "../lib/session";
import { useWakeLock } from "../lib/wake";
import { PRESETS } from "../data/presets";

const newUid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const reId = (items: PlanItem[]): PlanItem[] => { const m = new Map<string, string>(); return items.map(i => ({ ...i, uid: newUid(), ...(i.ss ? { ss: m.get(i.ss) ?? (m.set(i.ss, "s" + newUid()), m.get(i.ss)!) } : {}) })); };

interface Props { dayId: string; onDay: (id: string) => void; onOpenEx: (id: string) => void; }

export default function Workout({ dayId, onDay, onOpenEx }: Props) {
  const { state, dispatch } = useStore(), undo = useUndo(), removeItem = useRemoveItem();
  const wk = weekKey(), TABS = [...PROGRAM, EXTRA_DAY], plan = TABS.find(d => d.id === dayId) ?? currentDay().day, day = dayIn(state, wk, plan), st = dayStats(state, wk, plan);
  const sections: { title: string; section: "main" | "abs" }[] = [{ title: "Əsas məşq", section: "main" }, { title: "Qarın", section: "abs" }];
  const isExtra = day.id === EXTRA_DAY.id, ownItems = day.base === "extra"; // user-built days keep their items (with uid) in state.custom like the extra workout
  const [swapping, setSwapping] = useState<number | null>(null); // index of the exercise being replaced
  const [tplName, setTplName] = useState("");
  const [focus, setFocus] = useState<number | null>(null); // index of the exercise shown in focus mode
  const isDone = (i: number) => getLog(state, wk, day.id, day.items[i].exId, ik(day.items[i], i)).done;
  const startFocus = () => setFocus(Math.max(0, day.items.findIndex((_, i) => !isDone(i))));
  const at = focus === null || !day.items.length ? null : Math.min(focus, day.items.length - 1);
  useWakeLock(state.prefs.keepAwake);
  const setsAll = day.items.reduce((n, i) => n + i.sets, 0);
  const setsDone = day.items.reduce((n, it, i) => { const l = getLog(state, wk, day.id, it.exId, ik(it, i)), k = doneSets(l).length; return n + Math.min(it.sets, k || (l.done ? it.sets : 0)); }, 0);
  const sum = sessionSummary(state, wk, plan);
  const tags = day.items.map((it, i) => (ownItems ? it.ss : state.mainSS[day.base]?.[String(i)]));
  const letters = new Map<string, string>();
  tags.forEach(t => { if (t && !letters.has(t)) letters.set(t, String.fromCharCode(65 + letters.size)); });
  const tpls = Object.values(state.templates);
  const saveTpl = () => { const name = tplName.trim(); if (!name || !day.items.length) return; dispatch({ t: "saveTemplate", tpl: { id: newUid(), name: name.slice(0, 40), items: day.items.map(i => ({ ...i })) } }); setTplName(""); };
  const clearDay = () => {
    const keys = day.items.map((it, i) => slot(day.id, it.exId, ik(it, i))), back = logsBack(state, wk, keys);
    keys.forEach(key => dispatch({ t: "patchLog", wk, key, patch: { done: false, detail: undefined } }));
    undo("Bu günün işarələri silindi", () => dispatch(back));
  };
  const replaceItems = (items: PlanItem[], text: string) => { const back = itemsBack(state, day.id, items); dispatch({ t: "setItems", dayId: day.id, items }); undo(text, () => dispatch(back)); };

  const card = (i: number) => {
    const it = day.items[i], orig = plan.items[i].exId;
    return <ExerciseCard key={`${day.id}-${it.uid ?? i}-${it.exId}`} ex={EX_MAP[it.exId]} item={it} day={day} index={i} wk={wk} onOpen={onOpenEx} onRemove={it.uid ? () => removeItem(day.id, it.uid!, EX_MAP[it.exId].name) : undefined} onMove={it.uid ? dir => dispatch({ t: "moveItem", dayId: day.id, uid: it.uid!, dir }) : undefined}
                onSwap={() => setSwapping(i)} swappedFrom={orig !== it.exId ? EX_MAP[orig].name : undefined} onUnswap={isDone(i) ? undefined : () => dispatch({ t: "swap", wk, key: `${day.id}:${ik(it, i)}`, exId: null })}
                ssLabel={tags[i] ? letters.get(tags[i]!) : undefined} canLink={i < day.items.length - 1 && day.items[i + 1].section === it.section} linked={!!tags[i] && tags[i + 1] === tags[i]}
                onLink={() => dispatch(ownItems ? { t: "linkNext", dayId: day.id, uid: it.uid! } : { t: "linkMain", dayId: day.base, index: i, count: day.items.length })}
                restOnDone={!tags[i] || tags.lastIndexOf(tags[i]) === i} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Məşq günləri">
        {TABS.map(d => {
          const s = dayStats(state, wk, d), on = d.id === day.id;
          return (
            <button key={d.id} role="tab" aria-selected={on} onClick={() => { setFocus(null); onDay(d.id); }}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition ${on ? "btn-grad border-transparent" : "border-line bg-card hover:border-acc/50"}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">{d.name} · {d.label}</div>
              <div className="text-sm font-bold">{d.focus}</div>
              <div className="mt-1 text-[11px] opacity-80">{s.done}/{s.total} hazır</div>
            </button>
          );
        })}
      </div>

      <motion.header key={day.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl border border-line bg-card p-5">
        <div className="flex items-center justify-between gap-4"><div>
          <div className="text-xs font-bold uppercase tracking-wider text-acc2">{day.name} — {day.label}</div>
          <h1 className="text-2xl font-black sm:text-3xl">{day.focus}</h1>
          <p className="mt-1 text-sm text-mut">{st.total} hərəkətdən {st.done}-i tamamlandı</p>
          <button onClick={clearDay} disabled={st.done === 0} className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-mut hover:text-tx disabled:opacity-40"><RotateCcw size={14} /> Bu günün işarələrini sil</button>
        </div>
        <ProgressRing value={st.pct} label="hazır" /></div>
        {st.total > 0 && <div className="mt-4 grid items-center gap-4 border-t border-line pt-4 sm:grid-cols-[1fr_minmax(260px,320px)]">
          <div><div className="mb-2 flex justify-between text-xs text-mut"><span>Tamamlanan setlər</span><b className="tabular-nums text-tx">{setsDone}/{setsAll}</b></div><Bar pct={setsAll ? (setsDone / setsAll) * 100 : 0} label="Tamamlanan setlər" className="h-3" /></div>
          <WorkoutTimer day={`${day.name}: ${day.focus}`} sets={setsDone} complete={st.pct === 100} />
        </div>}
      </motion.header>

      {sum.done > 0 && (
        <section aria-label="Məşq yekunu" className={`rounded-2xl border p-4 ${st.pct === 100 ? "border-acc bg-acc/15" : "border-line bg-card"}`}>
          <h2 className="mb-3 text-sm font-bold">{st.pct === 100 ? "Məşq tamamlandı — əla iş!" : "Bu məşqin yekunu"}</h2>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([["Set", String(sum.sets)], ["Həcm", `${sum.volume.toLocaleString()} kq`], ["Müddət", sum.minutes ? `${sum.minutes} dəq` : "—"], ["Yeni rekord", String(sum.records)]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-card2 px-3 py-2"><dt className="text-[11px] text-mut">{k}</dt><dd className="text-lg font-black">{v}</dd></div>))}
          </dl>
        </section>
      )}

      {isExtra && (
        <section className="space-y-4 rounded-2xl border border-line bg-card p-5" aria-label="Şablonlar">
          <h2 className="font-bold">Şablonlar</h2>
          <p className="text-xs text-mut">Əlavə məşqini adla saxla və sonra bir kliklə geri yüklə. Kartlardakı "Superset" düyməsi hərəkəti növbətisi ilə birləşdirir: istirahət yalnız qrupun sonuncu hərəkətindən sonra başlayır.</p>
          <div className="flex flex-wrap gap-2">
            <input value={tplName} maxLength={40} onChange={e => setTplName(e.target.value)} onKeyDown={e => e.key === "Enter" && saveTpl()} placeholder="Şablon adı (məs. Qol günü)" aria-label="Şablon adı" className="min-w-0 flex-1 rounded-xl border border-line bg-card2 px-3 py-2.5 text-sm text-tx" />
            <button onClick={saveTpl} disabled={!tplName.trim() || !day.items.length} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold disabled:opacity-40"><Save size={16} /> Saxla</button>
            <button onClick={() => replaceItems([], "Siyahı təmizləndi")} disabled={!day.items.length} className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold disabled:opacity-40"><Trash2 size={16} /> Siyahını təmizlə</button>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-mut">Hazır proqramlar</h3>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(p => <button key={p.id} onClick={() => dispatch({ t: "setItems", dayId: day.id, items: [...day.items, ...reId(p.items)] })} className="rounded-xl border border-line bg-card2 px-3 py-2 text-xs font-semibold hover:border-acc">+ {p.name}</button>)}
            </div>
          </div>
          {tpls.length > 0 && (
            <ul className="divide-y divide-line text-sm">
              {tpls.map(t => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div><span className="font-semibold">{t.name}</span><span className="ml-2 text-xs text-mut">{t.items.length} hərəkət</span></div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => dispatch({ t: "setItems", dayId: day.id, items: [...day.items, ...reId(t.items)] })} className="rounded-lg border border-line bg-card2 px-3 py-1.5 text-xs font-semibold hover:border-acc">Əlavə et</button>
                    <button onClick={() => replaceItems(reId(t.items), `${t.name} yükləndi`)} className="rounded-lg border border-acc/50 bg-acc/10 px-3 py-1.5 text-xs font-semibold text-acc2">Əvəz et</button>
                    <button onClick={() => { dispatch({ t: "deleteTemplate", id: t.id }); undo(`${t.name} şablonu silindi`, () => dispatch({ t: "saveTemplate", tpl: t })); }} aria-label={`${t.name} şablonunu sil`} className="text-mut hover:text-red-400"><Trash2 size={15} /></button>
                  </div>
                </li>))}
            </ul>
          )}
        </section>
      )}
      {day.id === EXTRA_DAY.id && day.items.length === 0 && <p className="rounded-2xl border border-dashed border-line p-10 text-center text-mut">Əlavə məşqin hələ boşdur. Menyudan "Əlavə" bölməsinə keçib sənə lazım olan hərəkətləri seç.</p>}
      {at === null && day.items.length > 0 && <button onClick={startFocus} className="flex w-full items-center justify-center gap-2 rounded-2xl btn-grad py-3.5 font-bold"><Target size={18} /> Fokus rejimi — hərəkətləri bir-bir keç</button>}
      {at !== null && (
        <section aria-label="Fokus rejimi" className="mx-auto max-w-md space-y-3">
          <div className="flex items-center justify-between text-sm"><span className="font-bold">Hərəkət {at + 1} / {day.items.length}</span><button onClick={() => setFocus(null)} className="font-semibold text-mut hover:text-tx">Siyahıya qayıt</button></div>
          <Bar pct={st.pct} className="h-2" />
          {card(at)}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setFocus(at - 1)} disabled={at === 0} className="rounded-2xl border border-line bg-card py-3.5 text-sm font-bold disabled:opacity-40">← Əvvəlki</button>
            <button onClick={() => setFocus(at === day.items.length - 1 ? null : at + 1)} className={`rounded-2xl py-3.5 text-sm font-bold ${isDone(at) ? "btn-grad" : "border border-line bg-card"}`}>{at === day.items.length - 1 ? "Bitir" : "Növbəti →"}</button>
          </div>
        </section>
      )}
      {at === null && sections.map(sec => {
        const items = day.items.map((it, i) => ({ it, i })).filter(x => x.it.section === sec.section);
        if (!items.length) return null;
        return (
          <section key={sec.section}>
            <h2 className="mb-3 text-lg font-bold">{sec.title}</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map(({ i }) => card(i))}
            </div>
          </section>
        );
      })}
      <AnimatePresence>
        {swapping !== null && day.items[swapping] && <SwapSheet ex={EX_MAP[day.items[swapping].exId]} today={day.items.map(i => i.exId)} onClose={() => setSwapping(null)}
          onPick={id => { dispatch({ t: "swap", wk, key: `${day.id}:${ik(day.items[swapping], swapping)}`, exId: id === plan.items[swapping].exId ? null : id }); setSwapping(null); }} />}
      </AnimatePresence>
    </div>
  );
}
