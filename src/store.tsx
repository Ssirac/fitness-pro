import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { AppState, BodyEntry, Log, MyProgram, PlanItem, Prefs, Program, Template, Pause } from "./types";
import { DEFAULT, normalize, tidy, toggleLink } from "./lib/state";
import { isCustomId, syncProgram } from "./data/program";
import type { WorkoutId } from "./types";

const KEY = "fitnesspro.v1";

function load(): AppState {
  try { const raw = localStorage.getItem(KEY); return raw ? normalize(JSON.parse(raw)) : structuredClone(DEFAULT); }
  catch { return structuredClone(DEFAULT); }
}

export type Action =
  | { t: "patchLog"; wk: string; key: string; patch: Partial<Log> }
  | { t: "setWeight"; exId: string; v: number | null }
  | { t: "prefs"; p: Partial<Prefs> }
  | { t: "resetWeek"; wk: string }
  | { t: "addItem"; dayId: string; item: PlanItem }
  | { t: "removeItem"; dayId: string; uid: string }
  | { t: "moveItem"; dayId: string; uid: string; dir: -1 | 1 }
  | { t: "restoreItems"; dayId: string; items: PlanItem[]; after: string[] }
  | { t: "restoreLogs"; wk: string; logs: Record<string, Log | undefined> }
  | { t: "linkNext"; dayId: string; uid: string }
  | { t: "linkMain"; dayId: string; index: number; count: number }
  | { t: "setItems"; dayId: string; items: PlanItem[] }
  | { t: "saveTemplate"; tpl: Template }
  | { t: "deleteTemplate"; id: string }
  | { t: "saveProgram"; program: Program }
  | { t: "deleteProgram"; id: string }
  | { t: "setRest"; exId: string; sec: number | null }
  | { t: "setBody"; date: string; entry: BodyEntry | null }
  | { t: "replaceAll"; state: AppState }
  | { t: "toggleFav"; exId: string }
  | { t: "setSchedule"; schedule: Record<string, WorkoutId> }
  | { t: "setProgram"; program: MyProgram | null }
  | { t: "setPause"; from: string; pause: Pause | null }
  | { t: "setNote"; exId: string; text: string }
  | { t: "setGoal"; exId: string; v: number | null }
  | { t: "swap"; wk: string; key: string; exId: string | null }
  | { t: "applyPlan"; program: MyProgram; custom: Record<string, PlanItem[]>; prefs: Partial<Prefs>; keep?: Program }
  | { t: "resetAll" };

export function reducer(s: AppState, a: Action): AppState {
  switch (a.t) {
    case "patchLog": {
      const week = { ...(s.logs[a.wk] ?? {}) };
      const cur: Log = week[a.key] ?? { done: false, weight: null, reps: null };
      week[a.key] = { ...cur, ...a.patch };
      return { ...s, logs: { ...s.logs, [a.wk]: week } };
    }
    case "setWeight": {
      const w = { ...s.weights };
      if (a.v === null) delete w[a.exId]; else w[a.exId] = a.v;
      return { ...s, weights: w };
    }
    case "prefs": return { ...s, prefs: { ...s.prefs, ...a.p } };
    case "resetWeek": { const logs = { ...s.logs }; delete logs[a.wk]; return { ...s, logs }; }
    case "addItem": return { ...s, custom: { ...s.custom, [a.dayId]: [...(s.custom[a.dayId] ?? []), a.item] } };
    case "removeItem": return { ...s, custom: { ...s.custom, [a.dayId]: tidy((s.custom[a.dayId] ?? []).filter(i => i.uid !== a.uid)) } };
    case "setItems": return { ...s, custom: { ...s.custom, [a.dayId]: tidy(a.items) } };
    case "restoreItems": { // undo: the old list comes back, exercises added since (not in `after`) stay
      const added = (s.custom[a.dayId] ?? []).filter(i => !a.after.includes(i.uid!) && !a.items.some(o => o.uid === i.uid));
      return { ...s, custom: { ...s.custom, [a.dayId]: tidy([...a.items, ...added]) } };
    }
    case "restoreLogs": {
      const week = { ...(s.logs[a.wk] ?? {}) };
      for (const [k, l] of Object.entries(a.logs)) if (l) week[k] = l; else delete week[k];
      return { ...s, logs: { ...s.logs, [a.wk]: week } };
    }
    case "saveTemplate": return { ...s, templates: { ...s.templates, [a.tpl.id]: a.tpl } };
    case "deleteTemplate": { const t = { ...s.templates }; delete t[a.id]; return { ...s, templates: t }; }
    case "saveProgram": return { ...s, programs: { ...s.programs, [a.program.id]: a.program } };
    case "deleteProgram": { const p = { ...s.programs }; delete p[a.id]; return { ...s, programs: p }; }
    case "linkMain": {
      const cur = s.mainSS[a.dayId] ?? {};
      const tags = toggleLink(Array.from({ length: a.count }, (_, i) => cur[String(i)]), a.index, j => `m${a.dayId}${j}`);
      const next: Record<string, string> = {};
      tags.forEach((t, i) => { if (t) next[String(i)] = t; });
      const m = { ...s.mainSS }; if (Object.keys(next).length) m[a.dayId] = next; else delete m[a.dayId];
      return { ...s, mainSS: m };
    }
    case "linkNext": {
      const list = (s.custom[a.dayId] ?? []).map(x => ({ ...x }));
      const i = list.findIndex(x => x.uid === a.uid);
      if (i < 0 || i >= list.length - 1) return s;
      const cur = list[i], nx = list[i + 1];
      if (cur.ss && cur.ss === nx.ss) {
        const tag = cur.ss, fresh = `s${nx.uid}`;
        for (let j = i + 1; j < list.length; j++) if (list[j].ss === tag) list[j].ss = fresh;
      } else { const tag = cur.ss ?? nx.ss ?? `s${cur.uid}`; cur.ss = tag; nx.ss = tag; }
      return { ...s, custom: { ...s.custom, [a.dayId]: tidy(list) } };
    }
    case "moveItem": {
      const list = [...(s.custom[a.dayId] ?? [])];
      const i = list.findIndex(x => x.uid === a.uid), j = i + a.dir;
      if (i < 0 || j < 0 || j >= list.length) return s;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...s, custom: { ...s.custom, [a.dayId]: list } };
    }
    case "setRest": { const r = { ...s.restBy }; if (a.sec === null) delete r[a.exId]; else r[a.exId] = a.sec; return { ...s, restBy: r }; }
    case "setBody": { const b = { ...s.body }; if (a.entry === null) delete b[a.date]; else b[a.date] = a.entry; return { ...s, body: b }; }
    case "toggleFav": return { ...s, favs: s.favs.includes(a.exId) ? s.favs.filter(x => x !== a.exId) : [...s.favs, a.exId] };
    case "setSchedule": return Object.keys(a.schedule).length ? { ...s, schedule: a.schedule } : s; // keep at least one day
    case "setPause": { const pauses = { ...s.pauses }; if (a.pause) pauses[a.from] = a.pause; else delete pauses[a.from]; return { ...s, pauses }; }
    case "setProgram": return { ...s, program: a.program };
    case "setNote": { const n = { ...s.notes }; if (a.text) n[a.exId] = a.text.slice(0, 300); else delete n[a.exId]; return { ...s, notes: n }; }
    case "setGoal": { const g = { ...s.goals }; if (a.v) g[a.exId] = a.v; else delete g[a.exId]; return { ...s, goals: g }; }
    case "swap": {
      const m = { ...(s.swaps[a.wk] ?? {}) };
      if (a.exId) m[a.key] = a.exId; else delete m[a.key];
      return { ...s, swaps: { ...s.swaps, [a.wk]: m } };
    }
    case "applyPlan": { // a generated week replaces the self-built one; `keep` saves the old week under "Proqramlarım"
      const custom = Object.fromEntries(Object.entries(s.custom).filter(([d]) => !isCustomId(d)));
      return { ...s, custom: { ...custom, ...a.custom }, program: a.program, prefs: { ...s.prefs, ...a.prefs, intro: true }, programs: a.keep ? { ...s.programs, [a.keep.id]: a.keep } : s.programs };
    }
    case "replaceAll": return a.state;
    case "resetAll": return structuredClone(DEFAULT);
  }
}

interface Ctx { state: AppState; dispatch: (a: Action) => void; }
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  syncProgram(state.custom, state.schedule, state.program); // idempotent: rebuild PROGRAM before children render
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ } }, [state]);
  useEffect(() => { document.documentElement.classList.toggle("light", state.prefs.theme === "light"); document.documentElement.classList.toggle("dark", state.prefs.theme === "dark"); }, [state.prefs.theme]);
  const v = useMemo(() => ({ state, dispatch }), [state]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
