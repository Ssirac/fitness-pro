import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { holdAt, type HoldPhase } from "../lib/hold";
import { beep, unlockAudio, vibrate } from "../lib/sound";
import { useStore } from "../store";
import { useRest } from "../rest";
import Bar from "./Bar";

/** Counts a held set down and ticks it. `set` is the number of the next open set. */
export default function HoldTimer({ name, set, seconds, onDone }: { name: string; set: number; seconds: number; onDone: () => void }) {
  const { state } = useStore(), rest = useRest();
  const [run, setRun] = useState<{ start: number; seconds: number } | null>(null), [now, setNow] = useState<HoldPhase>({ phase: "end" });
  const done = useRef(onDone), sound = useRef(state.prefs.restSound), said = useRef("");
  done.current = onDone; sound.current = state.prefs.restSound;
  useEffect(() => setRun(null), [set]); // ticked by hand, or the count finished

  useEffect(() => {
    if (!run) return;
    const step = () => {
      const p = holdAt(run.start, run.seconds, Date.now());
      setNow(p);
      const key = p.phase === "end" ? "end" : p.phase + p.left;
      if (key === said.current) return;
      const first = p.phase === "hold" && !said.current.startsWith("hold");
      said.current = key;
      if (p.phase === "end") {
        window.clearInterval(id); setRun(null);
        if (sound.current) { [660, 880, 1100].forEach((f, i) => beep(f, 0.18, 0.3, i * 0.2)); vibrate([200, 100, 300]); }
        done.current();
      } else if (sound.current) {
        if (first) { beep(990, 0.25, 0.3); vibrate(150); }
        else if (p.phase === "prep" || p.left <= 3) beep(p.phase === "prep" ? 520 : 880, 0.08, 0.2);
      }
    };
    const id = window.setInterval(step, 100);
    step();
    return () => window.clearInterval(id);
  }, [run]);

  const start = () => { if (sound.current) unlockAudio(); rest.stop(); said.current = ""; setRun({ start: Date.now(), seconds }); };
  if (!run || now.phase === "end") return (
    <button onClick={start} aria-label={`${name} set ${set} üçün ${seconds} saniyəlik geri sayımı başlat`} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl btn-grad py-3 text-sm font-bold">
      <Play size={16} fill="currentColor" /> Set {set}: {seconds} saniyəni say</button>
  );
  const hold = now.phase === "hold";
  return (
    <div role="group" aria-label={`${name} geri sayımı`} className="mt-2 rounded-xl border border-acc/60 bg-acc/10 p-3">
      <div className="flex items-center gap-3">
        <span role="timer" className="min-w-14 text-center text-5xl font-black leading-none tabular-nums">{now.left}</span>
        <span className="min-w-0 flex-1 text-sm font-bold">{hold ? "Saxla" : "Hazırlaş"}<span className="block text-xs font-normal text-mut">{hold ? `Set ${set}, ${run.seconds} saniyə` : "Mövqeyini tut"}</span></span>
        <button onClick={() => setRun(null)} aria-label="Geri sayımı dayandır" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-card2"><Square size={16} fill="currentColor" /></button>
      </div>
      <Bar pct={hold ? (1 - (now.left - 1) / run.seconds) * 100 : 0} className="mt-3 h-2" />
    </div>
  );
}
