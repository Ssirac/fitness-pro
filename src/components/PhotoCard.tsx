import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Download, ImagePlus, Trash2 } from "lucide-react";
import { useUndo } from "../undo";
import { fmtDate } from "../lib/date";
import { iso } from "../lib/progress";
import { bestPair, listPhotos, onPhotos, POSES, putPhoto, removePhoto, shrink, type Photo, type Pose } from "../lib/photos";

const field = "mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-sm text-tx";
const day = (d: string) => { const [y, m, n] = d.split("-").map(Number); return fmtDate(new Date(y, m - 1, n)); };
const label = (p: Photo) => `${day(p.date)}, ${POSES[p.pose].toLowerCase()}`;
const weeksBetween = (a: Photo, b: Photo) => Math.round(Math.abs(Date.parse(b.date) - Date.parse(a.date)) / (7 * 86400000));

/** Object URLs for the stored photos; released when the list changes. */
function useUrls(list: Photo[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const made = Object.fromEntries(list.map(p => [p.id, URL.createObjectURL(p.blob)]));
    setUrls(made);
    return () => Object.values(made).forEach(u => URL.revokeObjectURL(u));
  }, [list]);
  return urls;
}

function Compare({ list, urls }: { list: Photo[]; urls: Record<string, string> }) {
  const first = useMemo(() => bestPair(list) ?? [list[0], list[list.length - 1]] as const, [list]);
  const [ids, setIds] = useState<{ a?: string; b?: string }>({}), [over, setOver] = useState(false), [cut, setCut] = useState(50);
  const a = list.find(p => p.id === ids.a) ?? first[0], b = list.find(p => p.id === ids.b) ?? first[1], weeks = weeksBetween(a, b);
  const pick = (k: "a" | "b", name: string, cur: Photo) => (
    <label className="text-xs text-mut">{name}
      <select value={cur.id} onChange={e => setIds(x => ({ ...x, [k]: e.target.value }))} className={field}>{list.map(p => <option key={p.id} value={p.id}>{label(p)}</option>)}</select></label>);
  const img = "h-full w-full object-cover";
  return (
    <div className="mt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold">Əvvəl və sonra{weeks > 0 && <span className="ml-1.5 text-sm font-semibold text-mut">{weeks} həftə</span>}</h3>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-card2 p-1" role="group" aria-label="Müqayisə növü">{([[false, "Yan-yana"], [true, "Üst-üstə"]] as const).map(([v, t]) => <button key={t} onClick={() => setOver(v)} aria-pressed={over === v} className={`h-9 rounded-lg px-3 text-xs font-bold ${over === v ? "btn-grad" : "text-mut"}`}>{t}</button>)}</div>
      </div>
      <div className="grid grid-cols-2 gap-3">{pick("a", "Əvvəl", a)}{pick("b", "Sonra", b)}</div>
      {over ? (
        <div className="mx-auto mt-3 max-w-sm">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-card2">
            <img src={urls[b.id]} alt={`Sonra: ${label(b)}`} className={img} />
            <img src={urls[a.id]} alt={`Əvvəl: ${label(a)}`} className={`absolute inset-0 ${img}`} style={{ clipPath: `inset(0 ${100 - cut}% 0 0)` }} />
            <span aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow" style={{ left: `${cut}%` }} />
            <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">Əvvəl</span><span className="absolute right-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">Sonra</span>
          </div>
          <input type="range" min={0} max={100} value={cut} onChange={e => setCut(+e.target.value)} aria-label="Əvvəl və sonra arasında sürüşdür" className="mt-3 h-8 w-full accent-acc" />
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3">{[a, b].map((p, i) => <figure key={i} className="aspect-[3/4] overflow-hidden rounded-2xl bg-card2"><img src={urls[p.id]} alt={`${i ? "Sonra" : "Əvvəl"}: ${label(p)}`} className={img} /></figure>)}</div>
      )}
    </div>
  );
}

export default function PhotoCard() {
  const undo = useUndo(), file = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<Photo[]>([]), [date, setDate] = useState(iso(new Date())), [pose, setPose] = useState<Pose>("front");
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const urls = useUrls(list);
  useEffect(() => {
    let on = true;
    const load = () => listPhotos().then(l => { if (on) setList(l); }, () => { if (on) setErr("Bu brauzer şəkilləri saxlamağa icazə vermir (gizli rejim ola bilər)."); });
    void load();
    const off = onPhotos(load);
    return () => { on = false; off(); };
  }, []);

  const add = async (f?: File) => {
    if (!f) return;
    setBusy(true); setErr("");
    try {
      const blob = await shrink(f).catch(() => null);
      if (!blob) setErr("Bu şəkil açılmadı. JPG və ya PNG seç.");
      else await putPhoto({ id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, date, pose, at: Date.now(), blob });
    } catch { setErr("Şəkil saxlanmadı. Cihazda yer olduğunu yoxla."); }
    setBusy(false);
    if (file.current) file.current.value = ""; // the same file can be picked again
  };
  const drop = (p: Photo) => removePhoto(p.id).then(() => undo("Şəkil silindi", () => void putPhoto(p)), () => setErr("Şəkil silinmədi."));
  const shown = list.filter(p => urls[p.id]);

  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="İrəliləyiş şəkilləri">
      <h2 className="flex items-center gap-2 font-bold"><Camera size={18} className="text-acc2" /> İrəliləyiş şəkilləri</h2>
      <p className="mb-4 mt-1 text-xs text-mut">Yalnız bu cihazda qalır: internetə, buluda və ehtiyat faylına düşmür. Brauzerin məlumatını silsən, şəkillər də silinər; lazım olanı yüklə.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="min-w-0 text-xs text-mut">Tarix<input type="date" value={date} max={iso(new Date())} onChange={e => e.target.value && setDate(e.target.value)} className={field} /></label>
        <label className="min-w-0 text-xs text-mut">Haradan çəkilib<select value={pose} onChange={e => setPose(e.target.value as Pose)} className={field}>{(Object.keys(POSES) as Pose[]).map(p => <option key={p} value={p}>{POSES[p]}</option>)}</select></label>
        <button onClick={() => file.current?.click()} disabled={busy} className="col-span-2 flex h-[42px] items-center justify-center gap-2 rounded-xl btn-grad px-5 text-sm font-bold disabled:opacity-50 sm:col-span-1"><ImagePlus size={17} /> {busy ? "Saxlanır…" : "Şəkil əlavə et"}</button>
        <input ref={file} type="file" accept="image/*" className="hidden" aria-label="İrəliləyiş şəkli seç" onChange={e => void add(e.target.files?.[0])} />
      </div>
      {err && <p role="alert" className="mt-3 text-sm font-semibold text-red-400">{err}</p>}
      {shown.length === 0 && !err && <p className="mt-4 text-sm text-mut">Hər 2–4 həftədən bir eyni yerdə, eyni işıqda və eyni duruşda çək. İki şəkil olanda müqayisə açılacaq.</p>}
      {shown.length > 1 && <Compare list={shown} urls={urls} />}
      {shown.length > 0 && (
        <ul className="no-scrollbar mt-5 flex gap-3 overflow-x-auto pb-1" aria-label="Bütün şəkillər">
          {[...shown].reverse().map(p => (
            <li key={p.id} className="w-32 shrink-0">
              <img src={urls[p.id]} alt={label(p)} loading="lazy" className="aspect-[3/4] w-full rounded-xl bg-card2 object-cover" />
              <div className="mt-1.5 text-xs font-semibold">{day(p.date)}</div><div className="text-[11px] text-mut">{POSES[p.pose]}</div>
              <div className="mt-1 flex gap-1.5">
                <a href={urls[p.id]} download={`fitness-pro-${p.date}-${p.pose}.jpg`} aria-label={`${label(p)}: yüklə`} className="grid h-10 flex-1 place-items-center rounded-lg border border-line bg-card2 text-mut hover:text-tx"><Download size={16} /></a>
                <button onClick={() => void drop(p)} aria-label={`${label(p)}: sil`} className="grid h-10 flex-1 place-items-center rounded-lg border border-line bg-card2 text-mut hover:text-red-400"><Trash2 size={16} /></button>
              </div>
            </li>))}
        </ul>
      )}
    </section>
  );
}
