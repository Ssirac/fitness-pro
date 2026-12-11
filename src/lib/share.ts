import type { PlanItem, Program } from "../types";
import { EX_MAP } from "../data/exercises";

export const newId = (p = "u") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const bytesToB64 = (b: number[]) => btoa(b.map(c => String.fromCharCode(c)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64ToBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

/** A 3-byte fingerprint of an exercise id, so a link does not have to carry the whole id. A test guards against clashes. */
export function exCode(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return (h ^ (h >>> 24)) & 0xffffff;
}

/** Common rep targets travel as one byte. Only append to this list: old links point into it by position. */
const REPS = ["8", "10", "12", "15", "20", "6–8", "8–10", "8–12", "10–12", "12–15", "10–15", "15–20", "30 san", "45 san", "60 san", "30–45 san", "30–60 san"];
const OWN_TEXT = 255;

/**
 * Compact binary form (version 2): name, then days; an exercise usually takes 5–6 bytes.
 * Flags byte: bits 0–3 sets, bit 4 abs section, bit 5 superset number follows. Only the program travels, no personal data.
 */
export function encodeProgram(p: Program): string {
  const out: number[] = [2];
  const text = (s: string) => { const b = new TextEncoder().encode(s).slice(0, 200); out.push(b.length, ...b); };
  text(p.name);
  out.push(p.days.length);
  p.days.forEach((d, n) => {
    text(d.name === `Gün ${n + 1}` ? "" : d.name);
    out.push(d.items.length);
    const tags: string[] = [];
    for (const i of d.items) {
      if (i.ss && !tags.includes(i.ss)) tags.push(i.ss);
      const code = exCode(i.exId);
      out.push(code >> 16, (code >> 8) & 255, code & 255, Math.min(10, Math.max(1, i.sets)) | (i.section === "abs" ? 16 : 0) | (i.ss ? 32 : 0));
      const at = REPS.indexOf(i.reps);
      if (at >= 0) out.push(at); else { out.push(OWN_TEXT); text(i.reps); }
      if (i.ss) out.push(tags.indexOf(i.ss) + 1);
    }
  });
  return bytesToB64(out);
}

export const shareLink = (p: Program) => `${location.origin}${location.pathname}#p=${encodeProgram(p)}`;

type Row = [exId: string, sets: number, reps: string, abs: number, ss: number];
type Raw = { name: string; days: [string, Row[]][] };

function readBinary(bytes: Uint8Array): Raw {
  let at = 1;
  const byte = () => { if (at >= bytes.length) throw new Error("short"); return bytes[at++]; };
  const text = () => { const len = byte(); if (at + len > bytes.length) throw new Error("short"); return new TextDecoder().decode(bytes.subarray(at, (at += len))); };
  const byCode = new Map(Object.keys(EX_MAP).map(id => [exCode(id), id]));
  const name = text();
  const days = Array.from({ length: byte() }, (): [string, Row[]] => {
    const dayName = text();
    const rows = Array.from({ length: byte() }, (): Row => {
      const code = (byte() << 16) | (byte() << 8) | byte();
      const flags = byte();
      const r = byte();
      const reps = r === OWN_TEXT ? text() : REPS[r] ?? "10";
      return [byCode.get(code) ?? "", flags & 15, reps, flags & 16, flags & 32 ? byte() : 0];
    });
    return [dayName, rows];
  });
  return { name, days };
}

/** Version 1 links (JSON) are still in people's chats. */
function readJson(bytes: Uint8Array): Raw | null {
  const [version, name, days] = JSON.parse(new TextDecoder().decode(bytes));
  return version === 1 && typeof name === "string" && Array.isArray(days) ? { name, days } : null;
}

/** Accepts a share link or bare code. Unknown exercises are dropped; returns null if nothing usable is left. */
export function decodeProgram(text: string): Program | null {
  try {
    const code = text.trim().split("#p=").pop()!;
    if (!code || code.length > 20000) return null;
    const bytes = b64ToBytes(code);
    const raw = bytes[0] === 2 ? readBinary(bytes) : readJson(bytes);
    if (!raw) return null;
    const out = raw.days.slice(0, 7).map(([dayName, items], n) => {
      const list: PlanItem[] = [];
      for (const [exId, sets, reps, abs, ss] of items.slice(0, 30)) {
        if (!Object.prototype.hasOwnProperty.call(EX_MAP, exId)) continue;
        list.push({ uid: newId(), exId, sets: Math.min(10, Math.max(1, Math.round(Number(sets)) || 3)), reps: String(reps ?? "10").slice(0, 14), section: abs ? "abs" : "main", ...(ss ? { ss: `s${n}-${Number(ss)}` } : {}) });
      }
      return { name: String(dayName).slice(0, 30) || `Gün ${n + 1}`, items: list };
    }).filter(d => d.items.length);
    return out.length ? { id: newId("g"), name: raw.name.slice(0, 40) || "Proqram", days: out } : null;
  } catch { return null; }
}
