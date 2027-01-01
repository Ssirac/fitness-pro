/** Progress photos live in this browser's IndexedDB only: they are not in the backup file, the cloud copy or any request. */
export type Pose = "front" | "side" | "back";
export const POSES: Record<Pose, string> = { front: "Öndən", side: "Yandan", back: "Arxadan" };
export interface Photo { id: string; date: string; /* 2027-01-31 */ pose: Pose; at: number; /* when it was added, orders photos of one day */ blob: Blob; }

const DB = "fitnesspro-photos", STORE = "photos", MAX = 1280;
const subs = new Set<() => void>();
export const onPhotos = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: "id" }); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const t = db.transaction(STORE, mode), r = f(t.objectStore(STORE));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => no(t.error ?? r.error);
    });
  } finally { db.close(); }
}
const changed = <T>(v: T) => { subs.forEach(f => f()); return v; };

export const sortPhotos = (l: Photo[]) => [...l].sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
export const listPhotos = async () => sortPhotos(await run<Photo[]>("readonly", s => s.getAll()));
export const putPhoto = (p: Photo) => run("readwrite", s => s.put(p)).then(changed);
export const removePhoto = (id: string) => run("readwrite", s => s.delete(id)).then(changed);
export const clearPhotos = () => run("readwrite", s => s.clear()).then(changed);

/** Size that fits into a MAX × MAX square without enlarging. */
export function fit(w: number, h: number, max = MAX): [number, number] {
  const k = Math.min(1, max / Math.max(w, h));
  return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
}
/** A smaller JPEG copy. Redrawing it also drops hidden data such as the place where the photo was taken. */
export async function shrink(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement("canvas");
    [c.width, c.height] = fit(img.naturalWidth, img.naturalHeight);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", .86));
  } finally { URL.revokeObjectURL(url); }
}

/** The pair shown first: the oldest and the newest photo of the pose that has the longest time between them. */
export function bestPair(list: Photo[]): [Photo, Photo] | null {
  let best: [Photo, Photo] | null = null, gap = -1;
  for (const p of Object.keys(POSES)) {
    const l = sortPhotos(list.filter(x => x.pose === p));
    if (l.length < 2) continue;
    const g = Date.parse(l[l.length - 1].date) - Date.parse(l[0].date);
    if (g > gap) { gap = g; best = [l[0], l[l.length - 1]]; }
  }
  return best;
}
