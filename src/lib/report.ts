import type { AppState } from "../types";
import { EX_MAP } from "../data/exercises";
import { allDone, trainingDays } from "./motivation";
import { iso } from "./progress";
import { assisted } from "./load";
import { entries } from "./records";
import { spanMinutes } from "./session";
import { logVolume } from "./sets";

export interface MonthReport { workouts: number; sets: number; volume: number; minutes: number; records: { exId: string; weight: number; before: number }[]; muscle: string | null; days: number[]; prev: { workouts: number; volume: number }; }

const inMonth = (d: Date, y: number, m: number) => d.getFullYear() === y && d.getMonth() === m;

export function monthReport(s: AppState, y: number, m: number): MonthReport {
  const all = allDone(s), list = all.filter(l => inMonth(l.date, y, m)), p = new Date(y, m - 1, 1);
  const before = all.filter(l => inMonth(l.date, p.getFullYear(), p.getMonth()));
  const count = (l: typeof all) => new Set(l.map(x => iso(x.date))).size, vol = (l: typeof all) => Math.round(l.reduce((v, x) => v + logVolume(x, x.sets), 0));
  const sessions = new Map<string, typeof all>(), muscles = new Map<string, number>();
  list.forEach(l => {
    const k = `${l.session}@${iso(l.date)}`; sessions.set(k, [...(sessions.get(k) ?? []), l]);
    const g = EX_MAP[l.exId]?.group; if (g) muscles.set(g, (muscles.get(g) ?? 0) + l.sets);
  });
  const records = [...new Set(list.filter(l => l.weight && !assisted(l.exId)).map(l => l.exId))].flatMap(exId => {
    const e = entries(s, exId), old = e.filter(x => x.at < new Date(y, m, 1).getTime()).reduce((b, x) => Math.max(b, x.weight), 0);
    const now = e.filter(x => inMonth(new Date(x.at), y, m)).reduce((b, x) => Math.max(b, x.weight), 0);
    return old && now > old && EX_MAP[exId] ? [{ exId, weight: now, before: old }] : [];
  }).sort((a, b) => b.weight / b.before - a.weight / a.before);
  return {
    workouts: count(list), sets: list.reduce((n, l) => n + l.sets, 0), volume: vol(list), minutes: [...sessions.values()].reduce((n, l) => n + spanMinutes(l), 0),
    records, muscle: [...muscles].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    days: trainingDays(s).map(d => d.split("-").map(Number)).filter(d => d[0] === y && d[1] === m + 1).map(d => d[2]),
    prev: { workouts: count(before), volume: vol(before) }
  };
}

export const fmtMinutes = (n: number) => (n >= 60 ? `${Math.floor(n / 60)} s ${n % 60} dəq` : `${n} dəq`);
export const fmtKg = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(1).replace(".", ",")} ton` : `${n.toLocaleString("ru-RU")} kq`);
