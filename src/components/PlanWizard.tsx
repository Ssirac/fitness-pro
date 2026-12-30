import { useMemo, useState } from "react";
import { ArrowLeft, Check, Dumbbell, Home, Play } from "lucide-react";
import { customActive, WEEKDAYS } from "../data/program";
import { EX_MAP } from "../data/exercises";
import { DAY_CHOICES, generate, GEAR, GOALS, GYM, HOME_GEAR, LEVELS, REST, type Gear, type Place, type Wishes } from "../lib/generate";
import { newId } from "../lib/share";
import { weekly } from "../lib/weekly";
import { useStore } from "../store";

const Choice = ({ on, label, hint, onClick, children }: { on: boolean; label: string; hint?: string; onClick: () => void; children?: React.ReactNode }) => (
  <button onClick={onClick} aria-pressed={on} className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${on ? "border-acc bg-acc/15" : "border-line bg-card2 hover:border-acc/50"}`}>
    {children}<span className="min-w-0 flex-1"><span className="block font-bold">{label}</span>{hint && <span className="block text-xs text-mut">{hint}</span>}</span>
    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${on ? "btn-grad border-transparent" : "border-line"}`}>{on && <Check size={14} />}</span>
  </button>
);

const TITLES = ["Məqsədin nədir?", "Səviyyən və günlərin", "Harada məşq edirsən?", "Proqramın hazırdır"];

/** Four short steps from a goal to a full week. `welcome` adds the first-visit greeting. */
export default function PlanWizard({ onDone, welcome }: { onDone: () => void; welcome?: boolean }) {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [w, setW] = useState<Wishes>({ goal: state.prefs.goal ?? "muscle", level: state.prefs.level ?? 1, days: 3, place: "gym", gear: GYM });
  const [homeGear, setHomeGear] = useState<Gear[]>(["db"]);
  const set = (p: Partial<Wishes>) => setW(v => ({ ...v, ...p }));
  const wishes = { ...w, gear: w.place === "gym" ? GYM : homeGear };
  const plan = useMemo(() => (step === 3 ? generate(wishes, () => newId()) : null), [step]);
  const replacing = customActive();

  const start = () => {
    if (!plan) return;
    dispatch({ t: "applyPlan", ...plan, prefs: { goal: w.goal, level: w.level, restSeconds: REST[w.goal], weekGoal: undefined }, keep: replacing ? { ...weekly(state), id: newId("g") } : undefined });
    onDone();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={4} aria-label="Addım">{TITLES.map((t, i) => <span key={t} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-acc" : "bg-card2"}`} />)}</div>
      {welcome && step === 0 && <p className="text-sm text-mut">Xoş gəldin! Bir neçə suala cavab ver, həftəlik məşq proqramın avtomatik hazırlansın. Bulud hesabın artıq varsa, "Keç" seç və Ayarlar bölməsindən hesabına daxil ol.</p>}
      <h3 className="text-lg font-extrabold">{TITLES[step]}</h3>

      {step === 0 && <div className="space-y-2">{GOALS.map(g => <Choice key={g.id} on={w.goal === g.id} label={g.label} hint={g.hint} onClick={() => set({ goal: g.id })} />)}</div>}

      {step === 1 && <>
        <div className="space-y-2">{LEVELS.map(l => <Choice key={l.id} on={w.level === l.id} label={l.label} hint={l.hint} onClick={() => set({ level: l.id })} />)}</div>
        <div><div className="mb-2 text-sm font-semibold">Həftədə neçə gün?</div>
          <div className="grid grid-cols-5 gap-2" role="group" aria-label="Həftədə neçə gün">{DAY_CHOICES.map(n => <button key={n} onClick={() => set({ days: n })} aria-pressed={w.days === n} className={`rounded-2xl py-3 text-lg font-black ${w.days === n ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{n}</button>)}</div>
          {w.level === 1 && w.days > 4 && <p className="mt-2 text-xs text-amber-400">Başlanğıc üçün 3 gün daha yaxşıdır: bədən dincəlməyə vaxt tapır.</p>}</div>
      </>}

      {step === 2 && <>
        <div className="space-y-2">
          {([["gym", "İdman zalı", "Bütün avadanlıq var", Dumbbell], ["home", "Ev", "Nəyin varsa, onunla", Home]] as const).map(([id, label, hint, Icon]) =>
            <Choice key={id} on={w.place === id} label={label} hint={hint} onClick={() => set({ place: id as Place })}><Icon size={20} className="shrink-0 text-acc2" /></Choice>)}
        </div>
        {w.place === "home" && <div><div className="mb-2 text-sm font-semibold">Evdə nə var? <span className="font-normal text-mut">Heç nə yoxdursa, boş saxla</span></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Evdəki avadanlıq">{HOME_GEAR.map(g => { const on = homeGear.includes(g); return (
            <button key={g} onClick={() => setHomeGear(v => (on ? v.filter(x => x !== g) : [...v, g]))} aria-pressed={on} className={`rounded-full px-4 py-2.5 text-sm font-semibold ${on ? "btn-grad" : "border border-line bg-card2 text-mut"}`}>{GEAR.find(x => x[0] === g)![1]}</button>); })}</div></div>}
      </>}

      {step === 3 && plan && <>
        <p className="text-sm text-mut">Setlər arası istirahət {REST[w.goal]} saniyə. Hərəkətləri, setləri və günləri sonra "Proqram yarat" bölməsində dəyişə bilərsən.</p>
        <ul className="space-y-2">
          {Object.keys(plan.program.days).map(Number).sort((a, b) => a - b).map(d => (
            <li key={d} className="rounded-2xl border border-line bg-card2 p-3.5">
              <div className="flex items-baseline justify-between gap-2"><span className="font-bold">{plan.program.days[d]}</span><span className="shrink-0 text-xs font-semibold text-acc2">{WEEKDAYS[d]}</span></div>
              <ul className="mt-1.5 space-y-0.5 text-xs text-mut">{plan.custom[`c${d}`].map(i => <li key={i.uid} className="flex justify-between gap-2"><span className="min-w-0 truncate">{EX_MAP[i.exId].name}</span><span className="shrink-0">{i.sets} × {i.reps}</span></li>)}</ul>
            </li>))}
        </ul>
        {replacing && <p className="rounded-xl bg-amber-400/15 px-3 py-2.5 text-xs font-semibold text-amber-400">İndiki fərdi proqramın bununla əvəz olunacaq. Onun surəti "Proqramlarım" bölməsində, bütün qeydlərin isə olduğu kimi qalır.</p>}
        <p className="text-[11px] text-mut">Ümumi tövsiyədir, tibbi məsləhət deyil. Zədən və ya xəstəliyin varsa, əvvəl həkimlə danış.</p>
      </>}

      <div className="sticky bottom-0 -mx-5 flex gap-3 border-t border-line bg-card px-5 pt-3">
        {step > 0 && <button onClick={() => setStep(s => s - 1)} aria-label="Əvvəlki addım" className="grid w-14 place-items-center rounded-2xl border border-line bg-card2"><ArrowLeft size={18} /></button>}
        {step < 3 ? <button onClick={() => setStep(s => s + 1)} className="flex-1 rounded-2xl btn-grad py-3.5 font-bold">{step === 2 ? "Proqramı hazırla" : "Davam et"}</button>
          : <button onClick={start} className="flex flex-1 items-center justify-center gap-2 rounded-2xl btn-grad py-3.5 font-bold"><Play size={18} fill="currentColor" /> Bu proqramla başla</button>}
      </div>
    </div>
  );
}
