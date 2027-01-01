/** "Rest is over" on the phone when the app is not in front. The choice belongs to the device, like the permission. */
const KEY = "fitnesspro.notify";
export const canNotify = () => "Notification" in window && "serviceWorker" in navigator;
export const notifyOn = () => { try { return canNotify() && Notification.permission === "granted" && localStorage.getItem(KEY) === "1"; } catch { return false; } };
/** Asks for the permission when needed. Must be called from a tap. */
export async function setNotify(on: boolean): Promise<"on" | "off" | "denied"> {
  const ok = on && canNotify() && (Notification.permission === "granted" || (Notification.permission !== "denied" && await Notification.requestPermission() === "granted"));
  try { if (ok) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { return "off"; }
  if (!ok) tell({ type: "rest-stop" });
  return ok ? "on" : on ? "denied" : "off";
}
function tell(msg: unknown) { try { void navigator.serviceWorker?.ready.then(r => r.active?.postMessage(msg)).catch(() => undefined); } catch { /* no service worker */ } }
/** The service worker keeps its own clock: a page in the background may be frozen before the rest ends. */
export const restStarted = (end: number, sound: boolean) => { if (notifyOn()) tell({ type: "rest", end, sound }); };
/** The page noticed the end itself; shown only if the service worker has not done it. */
export const restOver = (end: number, sound: boolean) => { if (notifyOn()) tell({ type: "rest-over", end, sound }); };
/** Stops a planned message and removes a shown one. */
export const restStopped = () => { if (notifyOn()) tell({ type: "rest-stop" }); };
