import type { AppState, Program } from "../types";
import { BASE, customActive, customId, PROGRAM, WEEKDAYS } from "../data/program";

/** The weekly program as it is trained now, including added exercises and supersets. */
export function weekly(state: AppState): Program {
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

const sig = (p: Program) => p.days.map(d => d.items.map(i => `${i.exId}|${i.sets}|${i.reps}|${i.section}|${i.ss ?? ""}`).join()).join("/");
/** The self-built week as a program to save before another one replaces it, also when it is switched off.
 *  Undefined when there is nothing to lose: no such week, or the same one is already saved. */
export function keptWeek(state: AppState, id: string): Program | undefined {
  const days = WEEKDAYS.map((n, wd) => ({ name: `${n} · ${state.program?.days[wd]?.trim() || "Məşq"}`.slice(0, 30), items: state.custom[customId(wd)] ?? [] })).filter(d => d.items.length);
  if (!days.length) return undefined;
  const p = { id, name: (state.program?.name || "Əvvəlki proqramım").slice(0, 40), days };
  return Object.values(state.programs).some(x => sig(x) === sig(p)) ? undefined : p;
}
