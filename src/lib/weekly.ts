import type { AppState, Program } from "../types";
import { BASE, customActive, PROGRAM } from "../data/program";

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
