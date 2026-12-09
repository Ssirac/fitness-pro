import type { AppState } from "../types";
import { normalize } from "./state";

export const BACKUP_VERSION = 1;

export function serialize(state: AppState): string {
  return JSON.stringify({ app: "fitness-pro", version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: state }, null, 2);
}

/** Returns a valid state, or null if the text is not a FITNESS PRO backup. */
export function parseBackup(text: string): AppState | null {
  try {
    const o = JSON.parse(text);
    if (!o || o.app !== "fitness-pro" || typeof o.data !== "object") return null;
    return normalize(o.data);
  } catch { return null; }
}

export function downloadBackup(state: AppState) {
  const blob = new Blob([serialize(state)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `fitness-pro-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const backupFile = (state: AppState) => new File([serialize(state)], `fitness-pro-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
export const canShareBackup = (state: AppState) => typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [backupFile(state)] });
/** Opens the phone's share sheet (Drive, e-mail, messengers). False if the user cancels. */
export async function shareBackup(state: AppState): Promise<boolean> {
  try { await navigator.share({ files: [backupFile(state)], title: "FITNESS PRO ehtiyat nüsxəsi" }); return true; }
  catch { return false; }
}
