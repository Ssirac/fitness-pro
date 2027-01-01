import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Minus, Pause, Play, Plus, RotateCcw, Timer, X } from "lucide-react";
import { useStore } from "./store";
import { canNotify, notifyOn, restOver, restStarted, restStopped, setNotify } from "./lib/notify";
import { loadRest, saveRest } from "./lib/resttime";
import { beep, unlockAudio, vibrate } from "./lib/sound";

interface RestCtx { start: (sec?: number) => void; stop: () => void; }
const C = createContext<RestCtx | null>(null);
export const useRest = () => { const c = useContext(C); if (!c) throw new Error("RestProvider missing"); return c; };

const PRESETS = [30, 45, 60, 90, 120, 180];
const fmt = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function RestProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useStore();
  const { restSeconds, restSound } = state.prefs;
  const [old] = useState(loadRest); // the rest that was going on before a reload
  const [total, setTotal] = useState(old?.total ?? restSeconds * 1000);
  const [remaining, setRemaining] = useState(old?.remaining ?? restSeconds * 1000);
  const [running, setRunning] = useState(old?.state === "running");
  const [finished, setFinished] = useState(old?.state === "finished");
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(() => canNotify() && !notifyOn() && Notification.permission === "default");
  const endRef = useRef(old?.end ?? 0), lastBeep = useRef(-1), soundRef = useRef(restSound);
  soundRef.current = restSound;

  // keep idle timer in sync with the preference
  const lastPref = useRef(restSeconds);
  useEffect(() => { if (lastPref.current === restSeconds) return; lastPref.current = restSeconds; if (!running && !finished) { setTotal(restSeconds * 1000); setRemaining(restSeconds * 1000); saveRest(null); } }, [restSeconds, running, finished]);

  useEffect(() => { if (old?.state === "running") restStarted(old.end, soundRef.current); }, [old]);

  // the system message is not needed once the app is on screen again
  useEffect(() => { const f = () => { if (document.visibilityState === "visible" && endRef.current <= Date.now()) restStopped(); }; f(); document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = endRef.current - Date.now();
      if (left <= 0) {
        setRemaining(0); setRunning(false); setFinished(true); setOpen(true);
        restOver(endRef.current, soundRef.current);
        if (soundRef.current && left > -15000) { [660, 880, 1100].forEach((f, i) => beep(f, 0.18, 0.3, i * 0.2)); vibrate([200, 100, 200, 100, 300]); }
        return;
      }
      setRemaining(left);
      const sec = Math.ceil(left / 1000);
      if (sec <= 3 && sec !== lastBeep.current) { lastBeep.current = sec; if (soundRef.current) beep(880, 0.08, 0.2); }
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const begin = useCallback((ms: number, show: boolean) => {
    if (soundRef.current) unlockAudio();
    endRef.current = Date.now() + ms; lastBeep.current = -1;
    setTotal(ms); setRemaining(ms); setFinished(false); setRunning(true);
    saveRest({ total: ms, end: endRef.current, left: ms }); restStarted(endRef.current, soundRef.current);
    if (show) setOpen(true);
  }, []);

  const start = useCallback((sec?: number) => begin((sec ?? restSeconds) * 1000, false), [begin, restSeconds]);
  const toggle = () => {
    if (running) { const left = Math.max(0, endRef.current - Date.now()); setRunning(false); setRemaining(left); saveRest({ total, end: null, left }); restStopped(); }
    else if (finished || remaining <= 0) begin(total, true);
    else { if (soundRef.current) unlockAudio(); endRef.current = Date.now() + remaining; lastBeep.current = -1; setRunning(true); saveRest({ total, end: endRef.current, left: remaining }); restStarted(endRef.current, soundRef.current); }
  };
  const reset = useCallback(() => { saveRest(null); restStopped(); setRunning(false); setFinished(false); setTotal(restSeconds * 1000); setRemaining(restSeconds * 1000); }, [restSeconds]);
  const adjust = (d: number) => {
    const delta = d * 1000;
    if (running) { endRef.current = Math.max(Date.now() + 5000, endRef.current + delta); setTotal(t => Math.max(5000, t + delta)); saveRest({ total: Math.max(5000, total + delta), end: endRef.current, left: remaining }); restStarted(endRef.current, soundRef.current); }
    else { setRemaining(r => Math.min(600000, Math.max(5000, r + delta))); setTotal(t => Math.min(600000, Math.max(5000, t + delta))); setFinished(false); saveRest(null); }
  };
  const pick = (s: number) => { lastPref.current = s; dispatch({ t: "prefs", p: { restSeconds: s } }); begin(s * 1000, true); };

  const value = useMemo(() => ({ start, stop: reset }), [start, reset]);
  const active = running || finished || remaining < total;
  const pct = total ? Math.min(1, Math.max(0, remaining / total)) : 0;
  const R = 54, CIRC = 2 * Math.PI * R;

  return (
    <C.Provider value={value}>
      {children}
      <div className="fixed bottom-[88px] right-4 z-50 flex flex-col items-end gap-3 lg:bottom-6 lg:right-6">
        <AnimatePresence>
          {open && (
            <motion.div role="dialog" aria-label="İstirahət taymeri" initial={{ opacity: 0, y: 16, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .96 }}
              className="w-[min(320px,calc(100vw-2rem))] rounded-3xl border border-acc/40 bg-card p-5 shadow-2xl shadow-black/50">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-bold"><Timer size={18} className="text-acc2" /> İstirahət taymeri</h2>
                <button onClick={() => setOpen(false)} aria-label="Taymeri bağla" className="grid h-8 w-8 place-items-center rounded-lg bg-card2 text-mut hover:text-tx"><X size={16} /></button>
              </div>
              <div className="relative mx-auto grid h-40 w-40 place-items-center">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
                  <defs><linearGradient id="rtg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D63A2F" /><stop offset="1" stopColor="#FF8A7A" /></linearGradient></defs>
                  <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="8" />
                  <circle cx="60" cy="60" r={R} fill="none" stroke={finished ? "#34D399" : "url(#rtg)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct)} style={{ transition: "stroke-dashoffset .25s linear" }} />
                </svg>
                <div className="absolute text-center" aria-live="polite">
                  <div className="text-4xl font-black tabular-nums">{fmt(remaining)}</div>
                  <div className={`text-xs ${finished ? "font-bold text-emerald-400" : "text-mut"}`}>{finished ? "İstirahət bitdi — növbəti set!" : running ? "İstirahət…" : active ? "Fasilə" : "Hazır"}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button onClick={() => adjust(-15)} aria-label="15 saniyə azalt" className="flex h-11 items-center gap-1 rounded-xl border border-line bg-card2 px-3 text-sm font-semibold"><Minus size={14} />15 san</button>
                <button onClick={toggle} aria-label={running ? "Fasilə" : "Başla"} className="grid h-14 w-14 place-items-center rounded-full btn-grad">{running ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}</button>
                <button onClick={() => adjust(15)} aria-label="15 saniyə artır" className="flex h-11 items-center gap-1 rounded-xl border border-line bg-card2 px-3 text-sm font-semibold"><Plus size={14} />15 san</button>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="İstirahət müddətləri">
                {PRESETS.map(s => (
                  <button key={s} onClick={() => pick(s)} aria-pressed={restSeconds === s && total === s * 1000}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${restSeconds === s ? "btn-grad" : "border border-line bg-card2 text-mut hover:text-tx"}`}>{s % 60 === 0 ? `${s / 60} dəq` : `${s} san`}</button>
                ))}
              </div>
              {bell && <button onClick={() => void setNotify(true).then(r => { setBell(false); if (r === "on" && running) restStarted(endRef.current, soundRef.current); })} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-card2 text-xs font-bold hover:border-acc"><BellRing size={15} /> Başqa tətbiqdə olanda bildiriş göstər</button>}
              <button onClick={reset} className="mx-auto mt-4 flex items-center gap-1.5 text-xs font-semibold text-mut hover:text-tx"><RotateCcw size={13} /> Sıfırla</button>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setOpen(o => !o)} aria-label={open ? "Taymeri gizlət" : "Taymeri göstər"} aria-expanded={open}
          className={`flex h-12 items-center gap-2 rounded-full px-4 font-bold sm:h-14 sm:px-5 shadow-xl shadow-black/40 transition ${finished ? "bg-emerald-500 text-white" : "btn-grad"} ${finished && !open ? "animate-pulse" : ""}`}>
          <Timer size={20} />
          <span className={`tabular-nums ${active ? "" : "hidden sm:inline"}`}>{active ? fmt(remaining) : "İstirahət"}</span>
        </button>
      </div>
    </C.Provider>
  );
}
