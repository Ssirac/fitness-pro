import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer as Stopwatch } from "lucide-react";
import { begin, clock, elapsed, IDLE, load, pause, store, type Watch } from "../lib/stopwatch";

/** Live workout time. Starts by itself with the first finished set and stops when the day is complete. */
export default function WorkoutTimer({ day, sets, complete }: { day: string; sets: number; complete: boolean }) {
  const [w, setW] = useState<Watch>(load), [, tick] = useState(0);
  const set = (n: Watch) => { setW(n); store(n); };
  const running = w.since !== null, ms = elapsed(w, Date.now());
  useEffect(() => { if (!running) return; const id = window.setInterval(() => tick(n => n + 1), 500); return () => window.clearInterval(id); }, [running]);

  const was = useRef({ day, sets, complete });
  useEffect(() => {
    const p = was.current; was.current = { day, sets, complete };
    if (p.day !== day) return; // another day was opened, nothing was ticked
    if (complete && !p.complete) { if (w.since !== null) set(pause(w, Date.now())); }
    else if (sets > p.sets && w.since === null && !w.acc) set(begin(w, day, Date.now()));
  }, [day, sets, complete]);

  return (
    <div role="group" aria-label="Məşq taymeri" className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${running ? "border-acc/60 bg-acc/10" : "border-line bg-card2"}`}>
      <Stopwatch size={20} className={`shrink-0 ${running ? "text-acc2" : "text-mut"}`} />
      <div className="min-w-0 flex-1">
        <div role="timer" className="text-2xl font-black leading-none tabular-nums">{clock(ms)}</div>
        <div className="mt-1 truncate text-[11px] text-mut">{w.day && w.day !== day ? w.day : running ? "Məşq gedir" : ms ? "Fasilə" : "Məşq taymeri"}</div>
      </div>
      {ms > 0 && <button onClick={() => set(IDLE)} aria-label="Məşq taymerini sıfırla" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card text-mut hover:text-tx"><RotateCcw size={17} /></button>}
      <button onClick={() => set(running ? pause(w, Date.now()) : begin(w, day, Date.now()))} aria-label={running ? "Məşq taymerini dayandır" : "Məşq taymerini başlat"} className="grid h-11 w-11 place-items-center rounded-xl btn-grad">{running ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button>
    </div>
  );
}
