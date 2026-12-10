import type { DayPlan, MyProgram, PlanItem, WorkoutId } from "../types";
import { EX_MAP } from "./exercises";

const m = (exId: string, sets: number, reps: string) => ({ exId, sets, reps, section: "main" as const });
const a = (exId: string, sets: number, reps: string) => ({ exId, sets, reps, section: "abs" as const });

/* The three workouts. Their exercises never change; only the weekdays they land on do. */
export const BASE: DayPlan[] = [
  { id: "mon", base: "mon", weekday: 0, label: "GÜN 1", name: "Bazar ertəsi", focus: "Sinə, Çiyin, Biceps", groups: ["Sinə", "Çiyin", "Biceps", "Qarın"], items: [
    m("incdb", 3, "8–12"), m("bench", 3, "8–10"), m("cablefly", 3, "12–15"), m("shpress", 3, "8–12"),
    m("lateral", 3, "12–15"), m("ezcurl", 3, "8–12"), m("inccurl", 3, "10–12"),
    a("cablecrunch", 3, "15"), a("hangknee", 3, "12–15")] },
  { id: "wed", base: "wed", weekday: 2, label: "GÜN 2", name: "Çərşənbə", focus: "Kürək, Triceps", groups: ["Kürək", "Triceps", "Qarın"], items: [
    m("latpull", 3, "8–12"), m("seatedrow", 3, "10–12"), m("chestrow", 3, "8–12"), m("straightarm", 2, "12–15"),
    m("ropepush", 3, "10–12"), m("ohtri", 3, "10–12"),
    a("revcrunch", 3, "15"), a("plank", 3, "30–60 san")] },
  { id: "fri", base: "fri", weekday: 4, label: "GÜN 3", name: "Cümə", focus: "Ayaq, Sinə, Biceps", groups: ["Ayaq", "Sinə", "Biceps", "Qarın"], items: [
    m("squat", 3, "8–10"), m("legpress", 3, "10–12"), m("legcurl", 3, "10–12"), m("legext", 2, "12–15"),
    m("calf", 3, "12–15"), m("inclinemachine", 3, "10–12"), m("cablefly", 2, "12–15"),
    m("preacher", 3, "10–12"), m("hammer", 2, "10–12"),
    a("cablecrunch", 3, "15"), a("hangleg", 3, "10–12")] }
];

export const WEEKDAYS = ["Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə", "Bazar"];
export const WEEKDAYS_SHORT = ["B.e.", "Ç.a.", "Çər", "C.a.", "Cümə", "Şən", "Baz"];

/* Əsas proqram dəyişməz qalır. Kitabxanadan seçilənlər ayrıca "Əlavə məşq"da toplanır. */
export const EXTRA_ID = "extra";
export const EXTRA_DAY: DayPlan = { id: "extra", base: "extra", weekday: -1, label: "ƏLAVƏ", name: "Əlavə məşq", focus: "Kitabxanadan seçdiklərim", groups: [], items: [] };
export const WORKOUT_IDS: WorkoutId[] = ["mon", "wed", "fri"];
export const DEFAULT_SCHEDULE: Record<string, WorkoutId> = { "0": "mon", "2": "wed", "4": "fri" };

/** Turns a weekday -> workout map into this week's sessions, in weekday order. */
export function sessions(schedule: Record<string, WorkoutId>): DayPlan[] {
  const seen: Partial<Record<WorkoutId, number>> = {};
  return Object.entries(schedule).sort(([a], [b]) => +a - +b).map(([wd, id]) => {
    const n = (seen[id] = (seen[id] ?? 0) + 1);
    return { ...BASE.find(b => b.id === id)!, id: n === 1 ? id : `${id}~${n}`, weekday: +wd, name: WEEKDAYS[+wd] };
  });
}

/** The scheduled sessions; rebuilt in place by syncProgram. */
export const PROGRAM: DayPlan[] = sessions(DEFAULT_SCHEDULE);

/** Session id of a user-built program day. */
export const customId = (weekday: number) => `c${weekday}`;
export const isCustomId = (id: string) => /^c[0-6]$/.test(id);

/** Sessions of the user's own program; days without exercises are skipped. */
export function customSessions(program: MyProgram, custom: Record<string, PlanItem[]>): DayPlan[] {
  const out: DayPlan[] = [];
  Object.keys(program.days).map(Number).sort((a, b) => a - b).forEach(wd => {
    const items = custom[customId(wd)] ?? [];
    if (!items.length) return;
    const groups = [...new Set(items.map(i => EX_MAP[i.exId]?.group).filter(Boolean))] as DayPlan["groups"];
    out.push({ id: customId(wd), base: "extra", weekday: wd, label: `GÜN ${out.length + 1}`, name: WEEKDAYS[wd], focus: program.days[wd]?.trim() || groups.slice(0, 3).join(", ") || "Fərdi məşq", groups, items });
  });
  return out;
}

export function syncProgram(custom: Record<string, PlanItem[]>, schedule: Record<string, WorkoutId> = DEFAULT_SCHEDULE, program: MyProgram | null = null) {
  EXTRA_DAY.items = custom[EXTRA_ID] ?? [];
  const mine = program ? customSessions(program, custom) : [];
  PROGRAM.splice(0, PROGRAM.length, ...(mine.length ? mine : sessions(schedule)));
}
/** True while the user's own program (not the default one) drives the week. */
export const customActive = () => PROGRAM.some(d => d.base === "extra");
