import type { Page } from "../types";

/** After an update the page files of the old version are gone from the server, so a tab left open cannot load a new page.
 *  It then reloads once and returns to the page that was asked for. */
const AT = "fp-reload", PAGE = "fp-page", AGAIN = 60_000, FRESH = 15_000;
type Box = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const isLoadError = (e: unknown) => e instanceof Error && /dynamically imported module|importing a module script failed|unable to preload/i.test(e.message);
/** False when it has just been tried (the server is unreachable) or cannot be remembered: never reload in a loop. */
export function mayReload(box: Box, now: number): boolean {
  try {
    if (now - Number(box.getItem(AT) ?? 0) < AGAIN) return false;
    box.setItem(AT, String(now));
    return box.getItem(AT) === String(now);
  } catch { return false; }
}
export const rememberPage = (p: Page) => { try { sessionStorage.setItem(PAGE, p); } catch { /* opens on the dashboard instead */ } };
/** The page to open after such a reload, else null. */
export function returnPage(box: Box, now: number): Page | null {
  try {
    if (now - Number(box.getItem(AT) ?? 0) > FRESH) return null;
    const p = box.getItem(PAGE);
    box.removeItem(PAGE); // used once: if that page fails again, the next reload opens the dashboard
    return p && ["workout", "builder", "gallery", "library", "programs", "progress", "settings"].includes(p) ? p as Page : null;
  } catch { return null; }
}
