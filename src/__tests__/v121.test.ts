import { describe, expect, it } from "vitest";
import { READY, readyPlan } from "../data/ready";
import { customSessions } from "../data/program";
import { holdAt, holdSeconds, PREP } from "../lib/hold";
import { calendarFile, googleLink, nextAt } from "../lib/remind";
import { isLoadError, mayReload, returnPage } from "../lib/stale";

const box = (init: Record<string, string> = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

describe("geri sayım", () => {
  it("takes the set's own seconds, else the lower end of the target", () => {
    expect([holdSeconds(null, "30"), holdSeconds(null, "30–60"), holdSeconds(45, "30"), holdSeconds(1, "30"), holdSeconds(null, "")]).toEqual([30, 30, 45, 5, 30]);
  });
  it("prepares, holds the full time and ends", () => {
    const at = (s: number) => holdAt(0, 30, s * 1000);
    expect(at(0)).toEqual({ phase: "prep", left: PREP });
    expect(at(PREP)).toEqual({ phase: "hold", left: 30 });
    expect(at(PREP + 29.9)).toEqual({ phase: "hold", left: 1 });
    expect(at(PREP + 30)).toEqual({ phase: "end" });
    expect(at(9999)).toEqual({ phase: "end" });
  });
});

describe("köhnə vərəq", () => {
  it("knows a missing page file from a real crash", () => {
    for (const m of ["Failed to fetch dynamically imported module: x.js", "error loading dynamically imported module: x.js", "Importing a module script failed.", "Unable to preload CSS for /a.css"]) expect(isLoadError(new TypeError(m)), m).toBe(true);
    expect(isLoadError(new TypeError("x is undefined"))).toBe(false);
    expect(isLoadError("text")).toBe(false);
  });
  it("reloads once, never in a loop, and goes back to the page", () => {
    const b = box({ "fp-page": "gallery" }), t = 1e12;
    expect(returnPage(b, t)).toBeNull();
    expect(mayReload(b, t)).toBe(true);
    expect(returnPage(b, t + 2000)).toBe("gallery");
    expect(returnPage(b, t + 3000)).toBeNull();
    expect(mayReload(b, t + 5000)).toBe(false);
    expect(returnPage(b, t + 20_000)).toBeNull();
    expect(mayReload(b, t + 61_000)).toBe(true);
    expect(returnPage(box({ "fp-page": "nope", "fp-reload": String(t) }), t)).toBeNull();
    expect(mayReload({ ...box(), setItem: () => { throw new Error(); } }, t)).toBe(false);
  });
});

describe("təqvim", () => {
  const p = readyPlan(), days = customSessions(p.program, p.custom), now = new Date(2026, 11, 30, 17, 0); // Wednesday
  it("starts on the next training hour", () => {
    expect(nextAt(2, "18:00", now)).toEqual(new Date(2026, 11, 30, 18, 0));
    expect(nextAt(2, "16:00", now)).toEqual(new Date(2027, 0, 6, 16, 0));
    expect(nextAt(0, "18:00", now)).toEqual(new Date(2027, 0, 4, 18, 0));
    expect(nextAt(4, "18:00", now)).toEqual(new Date(2027, 0, 1, 18, 0));
  });
  it("writes a valid file with one weekly event per day", () => {
    const f = calendarFile(days, { time: "18:00", before: 30 }, now), lines = f.split("\r\n");
    expect(lines.every(l => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(f.endsWith("END:VCALENDAR\r\n")).toBe(true);
    const flat = f.replace(/\r\n /g, "");
    expect(flat.match(/RRULE:.*/g)!.map(x => x.trim())).toEqual(["MO", "WE", "FR"].map(d => `RRULE:FREQ=WEEKLY;BYDAY=${d}`));
    expect(flat).toContain("DTSTART:20270104T180000");
    expect(flat.match(/TRIGGER:-PT30M/g)).toHaveLength(3);
    expect(flat).toContain("Bench Press 2 × 8–12\\nIncline Dumbbell Press");
    expect(new Set(flat.match(/UID:.*/g)).size).toBe(3);
    expect(calendarFile(days, { time: "18:00", before: 0 }, now)).toContain("TRIGGER:PT0M");
  });
  it("fills in Google's page with every day", () => {
    const u = new URL(googleLink(days, { time: "18:00", before: 30 }, now));
    expect(u.searchParams.get("dates")).toBe("20261230T180000/20261230T190000");
    expect(u.searchParams.get("recur")).toBe("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR");
    expect(u.searchParams.get("details")).toContain(READY.days[0].name);
  });
});
