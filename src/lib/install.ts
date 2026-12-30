import { useSyncExternalStore } from "react";

interface PromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }>; }
let saved: PromptEvent | null = null, installed = false;
const subs = new Set<() => void>(), tell = () => subs.forEach(f => f());

/** The browser offers installation once, early; keep the offer until the person asks for it. */
export function watchInstall() {
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); saved = e as PromptEvent; tell(); });
  window.addEventListener("appinstalled", () => { saved = null; installed = true; tell(); });
}

const isApp = () => installed || matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export type InstallState = "installed" | "ready" | "ios" | "manual";
const read = (): InstallState => (isApp() ? "installed" : saved ? "ready" : isIos() ? "ios" : "manual");
export const useInstall = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, read);

export async function install() {
  const e = saved;
  if (!e) return;
  saved = null;
  await e.prompt();
  await e.userChoice;
  tell();
}
