import type { DayPlan } from "../types";
import { EX_MAP } from "../data/exercises";

/** Weekly workout reminders for the phone's own calendar: it reminds even when the site is closed. */
export interface Remind { time: string; /* "18:00" */ before: number; /* minutes */ }
export const LENGTH = 60; // minutes the event takes in the calendar
const CODE = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const p2 = (n: number) => String(n).padStart(2, "0");
const local = (d: Date) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;

/** The next time this weekday (0 = Monday) comes at `time`; today counts while the hour is still ahead. */
export function nextAt(weekday: number, time: string, now: Date): Date {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  d.setDate(d.getDate() + ((weekday - ((d.getDay() + 6) % 7) + 7) % 7));
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
}
const listOf = (d: DayPlan) => d.items.map(i => `${EX_MAP[i.exId]?.name ?? i.exId} ${i.sets} × ${i.reps}`).join("\n");
const esc = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** Calendar files allow 75 bytes a line; longer ones continue after a space. */
function fold(line: string): string {
  const enc = new TextEncoder(); let out = "", n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += "\r\n "; n = 1; } out += ch; n += b; }
  return out;
}

/** One weekly event per training day. Fixed ids, so adding the file again updates the events where the calendar supports it. */
export function calendarFile(days: DayPlan[], r: Remind, now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  const events = days.flatMap(d => {
    const at = nextAt(d.weekday, r.time, now);
    return ["BEGIN:VEVENT", `UID:fitness-pro-${d.weekday}@ssirac.github.io`, `DTSTAMP:${stamp}`, `SEQUENCE:${Math.floor(now.getTime() / 60000) % 2 ** 31}`, `DTSTART:${local(at)}`, `DURATION:PT${LENGTH}M`,
      `RRULE:FREQ=WEEKLY;BYDAY=${CODE[d.weekday]}`, `SUMMARY:${esc(`Məşq: ${d.focus}`)}`, `DESCRIPTION:${esc(listOf(d))}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `TRIGGER:${r.before ? `-PT${r.before}M` : "PT0M"}`, `DESCRIPTION:${esc(`Məşq: ${d.focus}`)}`, "END:VALARM", "END:VEVENT"];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FITNESS PRO//AZ", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...events, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}

/** Google's "add event" page, filled in: one event that repeats on every training day. */
export function googleLink(days: DayPlan[], r: Remind, now: Date): string {
  const at = days.map(d => nextAt(d.weekday, r.time, now)).sort((a, b) => a.getTime() - b.getTime())[0];
  const q = new URLSearchParams({ action: "TEMPLATE", text: "Məşq: FITNESS PRO", dates: `${local(at)}/${local(new Date(at.getTime() + LENGTH * 60000))}`,
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${days.map(d => CODE[d.weekday]).join(",")}`, details: days.map(d => `${d.name}: ${d.focus}`).join("\n") });
  return `https://calendar.google.com/calendar/render?${q}`;
}

const KEY = "fitnesspro.remind";
export function loadRemind(): Remind {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Remind> | null;
    if (o && /^([01]\d|2[0-3]):[0-5]\d$/.test(o.time ?? "") && [0, 15, 30, 60, 120].includes(o.before!)) return { time: o.time!, before: o.before! };
  } catch { /* fall back to the usual evening hour */ }
  return { time: "18:00", before: 30 };
}
export const saveRemind = (r: Remind) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* asked again next time */ } };
