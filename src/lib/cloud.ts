// Firebase is loaded only when cloud sync is used.
import { firebaseConfig } from "./firebase-config";
import type { AppState } from "../types";
import { mergeStates, same } from "./merge";
import { normalize } from "./state";

export interface CloudStatus { user: string | null; busy: boolean; at: number | null; error: string | null; }
let status: CloudStatus = { user: null, busy: false, at: null, error: null };
const subs = new Set<() => void>();
const set = (p: Partial<CloudStatus>) => { status = { ...status, ...p }; subs.forEach(f => f()); };
export const getStatus = () => status;
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

const ON = "fitnesspro.sync.on", BASE = "fitnesspro.sync.base";
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
export const wasSignedIn = () => read(ON) === "1";
export const cloudAvailable = !!firebaseConfig;

let sdkPromise: ReturnType<typeof load> | null = null;
async function load() {
  const [app, auth, db] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore/lite")]);
  const a = app.initializeApp(firebaseConfig!);
  return { auth, db, au: auth.getAuth(a), fs: db.getFirestore(a) };
}
export const sdk = () => (sdkPromise ??= load().catch(e => { sdkPromise = null; throw e; }));

type Host = { get: () => AppState; apply: (s: AppState) => void };
let host: Host | null = null, uid: string | null = null, running = false, again = false, watching = false;

/** Connects the app state to the signed-in account. Safe to call more than once. */
export async function connect(h: Host) {
  host = h;
  if (!firebaseConfig || watching) return;
  watching = true;
  try {
    const { auth, au } = await sdk();
    auth.onAuthStateChanged(au, user => {
      uid = user?.uid ?? null;
      set({ user: user ? user.email ?? user.displayName ?? "Google hesabı" : null, error: null, at: null });
      if (user) { localStorage.setItem(ON, "1"); void syncNow(); }
    });
  } catch { watching = false; set({ error: "Bulud xidməti yüklənmədi. İnterneti yoxla." }); }
}

function loadBase(id: string): AppState | null {
  try { const b = JSON.parse(read(BASE) ?? "null"); return b?.uid === id ? normalize(b.data) : null; }
  catch { return null; }
}

export async function syncNow(): Promise<void> {
  if (!uid || !host) return;
  if (running) { again = true; return; }
  running = true; set({ busy: true });
  const id = uid;
  try {
    const { db, fs } = await sdk();
    const ref = db.doc(fs, "users", id);
    const start = host.get();
    const base = loadBase(id);
    const merged = await db.runTransaction(fs, async t => {
      const snap = await t.get(ref);
      const raw = snap.exists() ? snap.data().data : null;
      const remote = typeof raw === "string" ? normalize(JSON.parse(raw)) : null;
      const next = remote ? mergeStates(base, start, remote) : start;
      if (!remote || !same(next, remote)) t.set(ref, { data: JSON.stringify(next), updatedAt: db.serverTimestamp() });
      return next;
    });
    if (uid !== id) return; // signed out or switched while waiting
    localStorage.setItem(BASE, JSON.stringify({ uid: id, data: merged }));
    const now = host.get(); // the user may have typed while we were waiting
    const final = same(now, start) ? merged : mergeStates(start, now, merged);
    if (!same(final, now)) host.apply(final);
    set({ at: Date.now(), error: null });
  } catch (e) {
    const code = (e as { code?: string }).code ?? "";
    set({ error: code.includes("permission-denied") ? "Firestore qaydaları icazə vermir. Qaydaları yoxla." : "Sinxron alınmadı. İnternet qayıdanda yenidən cəhd ediləcək." });
  } finally {
    running = false; set({ busy: false });
    if (again) { again = false; void syncNow(); }
  }
}

/** Must run directly from a tap, with the SDK already loaded, or the browser blocks the window. */
export async function signIn() {
  try {
    const { auth, au } = await sdk();
    await auth.signInWithPopup(au, new auth.GoogleAuthProvider());
  } catch (e) {
    const code = (e as { code?: string }).code ?? "";
    if (code.includes("popup-closed") || code.includes("cancelled-popup")) return;
    set({ error: code.includes("popup-blocked") ? "Brauzer giriş pəncərəsini blokladı. Yenidən bas."
      : code.includes("unauthorized-domain") ? "Bu ünvan Firebase-də icazəli domenlərə əlavə edilməyib."
      : `Giriş alınmadı (${code || "naməlum xəta"}).` });
  }
}

/** Data stays on the device; only the link to the account is removed. */
export async function signOut() {
  const { auth, au } = await sdk();
  localStorage.removeItem(ON); localStorage.removeItem(BASE);
  await auth.signOut(au);
}
