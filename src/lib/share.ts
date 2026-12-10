import type { PlanItem, Program } from "../types";
import { EX_MAP } from "../data/exercises";

export const newId = (p = "u") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const toB64 = (s: string) => btoa(Array.from(new TextEncoder().encode(s), b => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));

/** Compact form: [1, name, [[dayName, [[exId, sets, reps, isAbs, supersetNo]]]]]. Only the program travels, no personal data. */
export function encodeProgram(p: Program): string {
  const days = p.days.map(d => {
    const tags: string[] = [];
    return [d.name, d.items.map(i => {
      if (i.ss && !tags.includes(i.ss)) tags.push(i.ss);
      return [i.exId, i.sets, i.reps, i.section === "abs" ? 1 : 0, i.ss ? tags.indexOf(i.ss) + 1 : 0];
    })];
  });
  return toB64(JSON.stringify([1, p.name, days]));
}

export const shareLink = (p: Program) => `${location.origin}${location.pathname}#p=${encodeProgram(p)}`;

/** Accepts a share link or bare code. Unknown exercises are dropped; returns null if nothing usable is left. */
export function decodeProgram(text: string): Program | null {
  try {
    const code = text.trim().split("#p=").pop()!;
    if (!code || code.length > 20000) return null;
    const [version, name, days] = JSON.parse(fromB64(code));
    if (version !== 1 || typeof name !== "string" || !Array.isArray(days)) return null;
    const out = days.slice(0, 7).map((d: unknown, n: number) => {
      const [dayName, items] = d as [unknown, unknown[]];
      const list: PlanItem[] = [];
      for (const raw of items.slice(0, 30)) {
        const [exId, sets, reps, abs, ss] = raw as [string, number, string, number, number];
        if (!Object.prototype.hasOwnProperty.call(EX_MAP, exId)) continue;
        list.push({ uid: newId(), exId, sets: Math.min(10, Math.max(1, Math.round(Number(sets)) || 3)), reps: String(reps ?? "10").slice(0, 14), section: abs ? "abs" : "main", ...(ss ? { ss: `s${n}-${Number(ss)}` } : {}) });
      }
      return { name: String(dayName).slice(0, 30) || `Gün ${n + 1}`, items: list };
    }).filter(d => d.items.length);
    return out.length ? { id: newId("g"), name: name.slice(0, 40) || "Proqram", days: out } : null;
  } catch { return null; }
}
