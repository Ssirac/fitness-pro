import { BASE, WEEKDAYS, WORKOUT_IDS, customActive } from "../data/program";
import { useStore } from "../store";
import { useUndo } from "../undo";
import type { WorkoutId } from "../types";

/** Weekdays that give rest between sessions for each weekly frequency. */
const FREQUENCY: Record<number, number[]> = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };

export default function ScheduleEditor() {
  const { state, dispatch } = useStore(), undo = useUndo();
  const count = Object.keys(state.schedule).length;
  const apply = (n: number) => dispatch({ t: "setSchedule", schedule: Object.fromEntries(FREQUENCY[n].map((d, i) => [String(d), WORKOUT_IDS[i % WORKOUT_IDS.length]])) });
  const pick = (day: number, v: string) => {
    const next = { ...state.schedule };
    if (v) next[day] = v as WorkoutId; else delete next[day];
    dispatch({ t: "setSchedule", schedule: next });
  };
  if (customActive()) return (
    <div className="space-y-3 text-sm">
      <p className="text-mut">Hazırda öz yaratdığın proqram aktivdir. Günləri və hərəkətləri "Proqram yarat" bölməsində dəyiş.</p>
      <button onClick={() => { const program = state.program; dispatch({ t: "setProgram", program: null }); undo("Standart proqrama keçdin", () => dispatch({ t: "setProgram", program })); }} className="rounded-xl border border-line bg-card2 px-4 py-2.5 font-semibold hover:border-acc">Standart proqrama qayıt</button>
    </div>
  );
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 text-sm text-mut">Həftədə neçə dəfə?</div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Həftədə məşq sayı">
          {[1, 2, 3, 4, 5, 6, 7].map(n => <button key={n} onClick={() => apply(n)} aria-pressed={count === n} className={`h-10 w-10 rounded-xl text-sm font-bold ${count === n ? "btn-grad" : "border border-line bg-card2 text-mut hover:text-tx"}`}>{n}</button>)}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {WEEKDAYS.map((name, i) => {
          const value = state.schedule[i] ?? "";
          return (
            <label key={name} className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm ${value ? "border-acc/50 bg-acc/10" : "border-line bg-card2"}`}>
              <span className="font-semibold">{name}</span>
              <select value={value} onChange={e => pick(i, e.target.value)} aria-label={`${name} məşqi`} className="min-w-0 max-w-[60%] rounded-lg border border-line bg-card px-2 py-1.5 text-xs text-tx">
                <option value="" disabled={count === 1 && !!value}>İstirahət</option>
                {BASE.map(b => <option key={b.id} value={b.id}>{b.label} — {b.focus}</option>)}
              </select>
            </label>
          );
        })}
      </div>
      <p className="text-xs text-mut">Rəqəm seçəndə günlər avtomatik paylanır, sonra istədiyin günü ayrıca dəyişə bilərsən. Hərəkətlər dəyişmir.{count >= 6 ? " Həftədə ən azı bir istirahət günü saxlamaq və eyni əzələyə 48 saat vermək tövsiyə olunur." : ""}</p>
    </div>
  );
}
