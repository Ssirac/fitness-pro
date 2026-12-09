import { useEffect } from "react";

/** Keeps the phone screen on while a workout is open (ignored where unsupported). */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null, dead = false;
    const take = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(l => { if (dead) void l.release(); else lock = l; }).catch(() => { /* denied, e.g. low battery */ });
    };
    take();
    document.addEventListener("visibilitychange", take);
    return () => { dead = true; document.removeEventListener("visibilitychange", take); void lock?.release(); };
  }, [on]);
}
