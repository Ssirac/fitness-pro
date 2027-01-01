import { useState } from "react";
import { useStore } from "../store";
import { oneRM, plates } from "../lib/calc";

const field = "mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx";
const num = (v: string) => { const n = parseFloat(v.replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; };

export default function Calculator() {
  const [w, setW] = useState("60"), [r, setR] = useState("8"), [bar, setBar] = useState(20);
  const weight = Math.min(num(w), 500), reps = Math.min(num(r), 30);
  const max = weight && reps ? oneRM(weight, reps) : 0;
  const { side, rest } = plates(weight, bar, useStore().state.prefs.gym?.plates);
  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="Kalkulyator">
      <h2 className="mb-1 font-bold">Kalkulyator</h2>
      <p className="mb-4 text-xs text-mut">Təxmini maksimum (Epley) və ştanqaya yığılacaq disklər. Maksimumu sınamaq üçün köməkçisiz cəhd etmə.</p>
      <div className="grid grid-cols-3 gap-3 text-sm text-mut">
        <label>Çəki (kq)<input inputMode="decimal" value={w} onChange={e => setW(e.target.value)} className={field} /></label>
        <label>Təkrar<input inputMode="numeric" value={r} onChange={e => setR(e.target.value)} className={field} /></label>
        <label>Ştanqa<select value={bar} onChange={e => setBar(+e.target.value)} className={field}>{[20, 15, 10].map(b => <option key={b} value={b}>{b} kq</option>)}</select></label>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-card2 p-4">
          <div className="text-xs text-mut">1 təkrar maksimumu</div>
          <div className="text-2xl font-black">{max ? `${Math.round(max)} kq` : "—"}</div>
          {max > 0 && <div className="mt-2 flex flex-wrap gap-2 text-xs text-mut">{[90, 80, 70, 60].map(p => <span key={p}>{p}%: <b className="text-tx">{Math.round((max * p) / 100 / 2.5) * 2.5}</b></span>)}</div>}
        </div>
        <div className="rounded-xl bg-card2 p-4">
          <div className="text-xs text-mut">Hər tərəfə disk ({weight} kq üçün)</div>
          <div className="mt-1 flex flex-wrap gap-1.5">{side.length ? side.map((p, i) => <span key={i} className="rounded-lg btn-grad px-2 py-1 text-xs font-bold">{p}</span>) : <span className="text-sm text-mut">Disk lazım deyil</span>}</div>
          {rest > 0 && <div className="mt-2 text-xs text-amber-400">{rest} kq disklərlə yığılmır.</div>}
        </div>
      </div>
    </section>
  );
}
