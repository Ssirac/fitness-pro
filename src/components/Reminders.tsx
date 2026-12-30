import { useState } from "react";
import { CalendarPlus, Download } from "lucide-react";
import { PROGRAM } from "../data/program";
import { calendarFile, googleLink, loadRemind, saveRemind, type Remind } from "../lib/remind";

const BEFORE = [[0, "başlayanda"], [15, "15 dəqiqə əvvəl"], [30, "30 dəqiqə əvvəl"], [60, "1 saat əvvəl"], [120, "2 saat əvvəl"]] as const;
const box = "mt-1 h-12 w-full rounded-xl border border-line bg-card2 px-3 text-base font-bold text-tx";

/** Puts the training days into the person's own calendar, which then does the reminding. */
export default function Reminders() {
  const [r, setR] = useState<Remind>(loadRemind), [saved, setSaved] = useState(false);
  const set = (p: Partial<Remind>) => { const n = { ...r, ...p }; if (!n.time) return; setR(n); saveRemind(n); setSaved(false); };
  const save = () => {
    const url = URL.createObjectURL(new Blob([calendarFile(PROGRAM, r, new Date())], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "fitness-pro.ics";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setSaved(true);
  };
  const btn = "flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold";
  return (
    <div className="space-y-4">
      <p className="text-sm text-mut">Hər həftə: <b className="text-tx">{PROGRAM.map(d => d.name).join(", ")}</b></p>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-mut">Məşq saatı<input type="time" required value={r.time} onChange={e => set({ time: e.target.value })} className={box} /></label>
        <label className="text-xs text-mut">Xatırlat<select value={r.before} onChange={e => set({ before: +e.target.value })} className={box}>{BEFORE.map(([n, t]) => <option key={n} value={n}>{t}</option>)}</select></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={save} className={`${btn} btn-grad`}><Download size={17} /> Təqvim faylını yüklə</button>
        <a href={googleLink(PROGRAM, r, new Date())} target="_blank" rel="noopener noreferrer" className={`${btn} border border-acc/50 bg-acc/10 text-acc2 hover:bg-acc/20`}><CalendarPlus size={17} /> Google Təqvimdə aç</a>
      </div>
      {saved && <p role="status" className="text-sm font-semibold">Fayl yükləndi. Onu aç və təqvimə əlavə etməni təsdiqlə.</p>}
      <p className="text-xs text-mut">Fayl iPhone, Outlook və əksər təqvimlər üçündür. Google Təqvimdə "Saxla" düyməsinə toxunmalısan, xatırlatma vaxtını isə orada seçirsən. Məşq günlərini dəyişsən, təqvimi də yenilə.</p>
    </div>
  );
}
