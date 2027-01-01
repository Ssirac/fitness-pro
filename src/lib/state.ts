import type { AppState, BodyEntry, Gym, PlanItem, WorkoutId } from "../types";
import { DEFAULT_SCHEDULE, WORKOUT_IDS } from "../data/program";

export const DEFAULT: AppState = {
  logs: {}, weights: {}, custom: {}, restBy: {}, body: {}, templates: {}, programs: {}, mainSS: {}, favs: [], notes: {}, goals: {}, swaps: {}, pauses: {}, program: null, schedule: { ...DEFAULT_SCHEDULE },
  prefs: { name: "", theme: "dark", animate: true, restSeconds: 60, autoRest: true, restSound: true, keepAwake: true }
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown): number | undefined => (typeof v === "number" && isFinite(v) && v >= 0 && v < 10000 ? v : undefined);

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const sizes = (v: unknown, max: number, n: number): number[] => (Array.isArray(v) ? [...new Set(v.map(num).filter((x): x is number => !!x && x >= .25 && x <= max))].sort((a, b) => a - b).slice(0, n) : []);
const step = (v: unknown) => { const n = num(v); return n && n >= .5 && n <= 50 ? n : undefined; };
function cleanGym(o: Record<string, unknown>): Gym | undefined {
  const plates = sizes(o.plates, 50, 15), bells = sizes(o.bells, 120, 100), stack = step(o.stack);
  const steps = Object.fromEntries(Object.entries(isObj(o.steps) ? o.steps : {}).flatMap(([k, v]) => { const n = step(v); return n && k.length <= 40 ? [[k, n]] : []; }));
  const g: Gym = { ...(plates.length ? { plates } : {}), ...(bells.length ? { bells } : {}), ...(stack ? { stack } : {}), ...(Object.keys(steps).length ? { steps } : {}) };
  return Object.keys(g).length ? g : undefined;
}

function cleanItems(list: unknown[]): PlanItem[] {
  return list.filter(isObj).filter(i => typeof i.exId === "string" && typeof i.uid === "string")
    .map(i => ({ uid: String(i.uid), exId: String(i.exId), sets: Math.min(10, Math.max(1, Math.round(num(i.sets) ?? 3))), reps: String(i.reps ?? "10").slice(0, 14), section: i.section === "abs" ? "abs" as const : "main" as const,
      ...(typeof i.ss === "string" && i.ss ? { ss: i.ss.slice(0, 40) } : {}) }));
}
/** A superset needs at least two members; drop tags that have only one. */
export function tidy(list: PlanItem[]): PlanItem[] {
  const n: Record<string, number> = {};
  list.forEach(i => { if (i.ss) n[i.ss] = (n[i.ss] ?? 0) + 1; });
  return list.map(i => (i.ss && n[i.ss] < 2 ? (({ ss: _ss, ...r }) => r)(i) : i));
}

/** Link/unlink item i with i+1 in a list of superset tags (shared by main and extra days). */
export function toggleLink(tags: (string | undefined)[], i: number, mk: (j: number) => string): (string | undefined)[] {
  const t = [...tags];
  if (i < 0 || i >= t.length - 1) return t;
  const cur = t[i], nx = t[i + 1];
  if (cur && cur === nx) { const fresh = mk(i + 1); for (let j = i + 1; j < t.length; j++) if (t[j] === cur) t[j] = fresh; }
  else { const tag = cur ?? nx ?? mk(i); t[i] = tag; t[i + 1] = tag; }
  const n: Record<string, number> = {};
  t.forEach(x => { if (x) n[x] = (n[x] ?? 0) + 1; });
  return t.map(x => (x && n[x] < 2 ? undefined : x));
}

/** Turns untrusted JSON (localStorage or an imported file) into a valid AppState. */
export function normalize(o: unknown): AppState {
  const s = structuredClone(DEFAULT);
  if (!isObj(o)) return s;
  if (isObj(o.logs)) {
    for (const [wk, week] of Object.entries(o.logs)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(wk) || !isObj(week)) continue;
      const w: AppState["logs"][string] = {};
      for (const [k, l] of Object.entries(week)) {
        if (!isObj(l)) continue;
        w[k] = { done: l.done === true, weight: num(l.weight) ?? null, reps: num(l.reps) ?? null, ...(typeof l.at === "number" && l.at > 0 && l.at < 1e14 ? { at: l.at } : {}), ...(typeof l.from === "number" && l.from > 0 && l.from < 1e14 ? { from: l.from } : {}), ...(typeof l.sets === "number" && l.sets >= 1 && l.sets <= 10 ? { sets: Math.round(l.sets) } : {}),
          ...(Array.isArray(l.detail) ? { detail: l.detail.slice(0, 10).map(x => { const e = isObj(x) ? x : {}; return { w: num(e.w) ?? null, r: num(e.r) ?? null, done: e.done === true, ...(e.e === 1 || e.e === 2 || e.e === 3 ? { e: e.e } : {}) }; }) } : {}) };
      }
      s.logs[wk] = w;
    }
  }
  if (isObj(o.weights)) for (const [k, v] of Object.entries(o.weights)) { const n = num(v); if (n !== undefined) s.weights[k] = n; }
  if (isObj(o.restBy)) for (const [k, v] of Object.entries(o.restBy)) { const n = num(v); if (n !== undefined && n >= 5 && n <= 600) s.restBy[k] = n; }
  if (isObj(o.goals)) for (const [k, v] of Object.entries(o.goals)) { const n = num(v); if (n && k.length <= 40) s.goals[k] = n; }
  if (isObj(o.swaps)) {
    for (const [wk, m] of Object.entries(o.swaps)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(wk) || !isObj(m)) continue;
      const r: Record<string, string> = {};
      for (const [k, v] of Object.entries(m)) if (typeof v === "string" && v && v.length <= 40 && k.length <= 60) r[k] = v;
      if (Object.keys(r).length) s.swaps[wk] = r;
    }
  }
  if (isObj(o.pauses)) {
    for (const [d, p] of Object.entries(o.pauses)) {
      if (!ISO.test(d) || !isObj(p)) continue;
      const to = typeof p.to === "string" && ISO.test(p.to) && p.to >= d ? p.to : null;
      s.pauses[d] = { why: p.why === "sick" || p.why === "trip" ? p.why : "other", to };
    }
  }
  if (isObj(o.custom)) {
    for (const [d, list] of Object.entries(o.custom)) {
      if (!Array.isArray(list)) continue;
      s.custom[d] = tidy(cleanItems(list));
    }
  }
  if (isObj(o.mainSS)) {
    for (const [d, m] of Object.entries(o.mainSS)) {
      if (!isObj(m)) continue;
      const r: Record<string, string> = {};
      for (const [i, t] of Object.entries(m)) if (/^\d{1,2}$/.test(i) && typeof t === "string" && t) r[i] = t.slice(0, 40);
      if (Object.keys(r).length) s.mainSS[d.slice(0, 20)] = r;
    }
  }
  if (isObj(o.templates)) {
    for (const [id, t] of Object.entries(o.templates)) {
      if (!isObj(t) || typeof t.name !== "string" || !Array.isArray(t.items)) continue;
      const items = tidy(cleanItems(t.items));
      if (items.length) s.templates[id.slice(0, 40)] = { id: id.slice(0, 40), name: t.name.slice(0, 40) || "Şablon", items };
    }
  }
  if (isObj(o.programs)) {
    for (const [id, p] of Object.entries(o.programs).slice(0, 30)) {
      if (!isObj(p) || typeof p.name !== "string" || !Array.isArray(p.days)) continue;
      const days = p.days.slice(0, 7).filter(isObj).map((d, n) => ({ name: String(d.name ?? "").slice(0, 30) || `Gün ${n + 1}`, items: tidy(cleanItems(Array.isArray(d.items) ? d.items.slice(0, 30) : [])) })).filter(d => d.items.length);
      const key = id.slice(0, 40);
      if (days.length) s.programs[key] = { id: key, name: p.name.slice(0, 40) || "Proqram", days };
    }
  }
  if (isObj(o.body)) {
    for (const [d, e] of Object.entries(o.body)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isObj(e)) continue;
      const b: BodyEntry = {};
      (["weight", "chest", "waist", "arm", "thigh"] as const).forEach(k => { const n = num(e[k]); if (n !== undefined) b[k] = n; });
      if (Object.keys(b).length) s.body[d] = b;
    }
  }
  if (Array.isArray(o.favs)) s.favs = [...new Set(o.favs.filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= 40))].slice(0, 500);
  if (isObj(o.notes)) for (const [k, v] of Object.entries(o.notes)) if (typeof v === "string" && v.trim() && k.length <= 40) s.notes[k] = v.slice(0, 300);
  if (isObj(o.schedule)) {
    const days = Object.entries(o.schedule).filter(([d, id]) => /^[0-6]$/.test(d) && WORKOUT_IDS.includes(id as WorkoutId)) as [string, WorkoutId][];
    if (days.length) s.schedule = Object.fromEntries(days);
  }
  if (isObj(o.program) && isObj(o.program.days)) {
    const days: Record<string, string> = {};
    for (const [d, t] of Object.entries(o.program.days)) if (/^[0-6]$/.test(d)) days[d] = typeof t === "string" ? t.slice(0, 40) : "";
    if (Object.keys(days).length) s.program = { name: typeof o.program.name === "string" ? o.program.name.slice(0, 40) : "", days };
  }
  if (isObj(o.prefs)) {
    const p = o.prefs;
    if (typeof p.name === "string") s.prefs.name = p.name.slice(0, 24);
    if (p.theme === "light" || p.theme === "dark") s.prefs.theme = p.theme;
    if (typeof p.animate === "boolean") s.prefs.animate = p.animate;
    if (typeof p.autoRest === "boolean") s.prefs.autoRest = p.autoRest;
    if (typeof p.restSound === "boolean") s.prefs.restSound = p.restSound;
    if (typeof p.keepAwake === "boolean") s.prefs.keepAwake = p.keepAwake;
    if (typeof p.lastBackup === "number" && p.lastBackup > 0 && p.lastBackup < 1e14) s.prefs.lastBackup = p.lastBackup;
    if (p.intro === true) s.prefs.intro = true;
    if (p.goal === "muscle" || p.goal === "strength" || p.goal === "fat" || p.goal === "fit") s.prefs.goal = p.goal;
    if (p.level === 1 || p.level === 2 || p.level === 3) s.prefs.level = p.level;
    const g = num(p.weekGoal); if (g !== undefined && g >= 1 && g <= 7) s.prefs.weekGoal = Math.round(g);
    const gym = isObj(p.gym) ? cleanGym(p.gym) : undefined; if (gym) s.prefs.gym = gym;
    const r = num(p.restSeconds); if (r !== undefined && r >= 5 && r <= 600) s.prefs.restSeconds = r;
  }
  return s;
}
