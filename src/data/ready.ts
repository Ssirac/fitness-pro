import type { AppState, MyProgram, PlanItem } from "../types";
import { customId } from "./program";

type Row = [exId: string, sets: number, reps: string, section?: PlanItem["section"]];
const DAYS: { weekday: number; name: string; muscles: string; rows: Row[] }[] = [
  { weekday: 0, name: "Push + Qarın", muscles: "Sinə, çiyin, triceps, qarın", rows: [
    ["bench", 2, "8–12"], ["incdb", 2, "8–12"], ["shpress", 2, "10–12"], ["lateral", 2, "12–15"], ["pushdown", 2, "10–12"], ["ohtri", 2, "10–12"],
    ["plank", 2, "30 san", "abs"], ["revcrunch", 2, "10–12", "abs"]] },
  { weekday: 2, name: "Pull + Qarın", muscles: "Kürək, arxa çiyin, biceps, qarın", rows: [
    ["latpull", 2, "10–12"], ["seatedrow", 2, "10–12"], ["chestrow", 2, "10–12"], ["facepull", 2, "12–15"], ["dbcurl", 2, "10–12"], ["hammer", 2, "10–12"],
    ["deadbug", 2, "10", "abs"], ["plank", 2, "30 san", "abs"]] },
  { weekday: 4, name: "Upper + Ayaq + Qarın", muscles: "Sinə, kürək, çiyin, qol, ayaq, qarın", rows: [
    ["barincline", 2, "8–12"], ["cablefly", 2, "10–12"], ["assistpull", 2, "8–12"], ["seatedrow", 2, "10–12"], ["lateral", 2, "12–15"], ["dbcurl", 2, "10–12"],
    ["pushdown", 2, "10–12"], ["legpress", 2, "10–12"], ["legcurl", 2, "10–12"], ["revcrunch", 2, "10–12", "abs"]] }
];

/** A finished week that is switched on with one tap. Uids are fixed, so switching back to it finds the sets already ticked this week. */
export const READY = {
  name: "3 günlük Push / Pull / Upper",
  days: DAYS.map(d => ({ weekday: d.weekday, name: d.name, muscles: d.muscles,
    items: d.rows.map(([exId, sets, reps, section = "main"], i): PlanItem => ({ uid: `r${d.weekday}-${i}`, exId, sets, reps, section })) }))
};

export const readyPlan = (): { program: MyProgram; custom: Record<string, PlanItem[]> } => ({
  program: { name: READY.name, days: Object.fromEntries(READY.days.map(d => [String(d.weekday), d.name])) },
  custom: Object.fromEntries(READY.days.map(d => [customId(d.weekday), d.items.map(i => ({ ...i }))]))
});

const sig = (l: PlanItem[] = []) => l.map(i => `${i.exId}|${i.sets}|${i.reps}`).join();
/** True while this week is the one being trained, unchanged. */
export const readyActive = (s: AppState) => !!s.program && Object.keys(s.program.days).filter(d => s.custom[customId(+d)]?.length).length === READY.days.length
  && READY.days.every(d => s.program!.days[d.weekday] !== undefined && sig(s.custom[customId(d.weekday)]) === sig(d.items));
