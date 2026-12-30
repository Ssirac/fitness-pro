import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react";
import { useStore } from "../store";
import { EX_MAP } from "../data/exercises";
import { fmtMonth } from "../lib/date";
import { fmtKg, fmtMinutes, monthReport, type MonthReport as Report } from "../lib/report";

const W = 1080, H = 1350, FONT = 'Inter, "Segoe UI", system-ui, sans-serif';

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
/** Shortens a text until it fits. */
function fit(c: CanvasRenderingContext2D, s: string, max: number) {
  if (c.measureText(s).width <= max) return s;
  while (s.length > 1 && c.measureText(s + "…").width > max) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}

function draw(cv: HTMLCanvasElement, r: Report, y: number, m: number, name: string) {
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  const text = (s: string, x: number, yy: number, size: number, weight: number, color: string, align: CanvasTextAlign = "left") => { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, yy); };
  c.fillStyle = "#101113"; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W, 0, 0, W, 0, 900); glow.addColorStop(0, "rgba(214,58,47,.42)"); glow.addColorStop(1, "rgba(214,58,47,0)"); c.fillStyle = glow; c.fillRect(0, 0, W, H);
  text("FITNESS", 72, 118, 34, 900, "#F4F4F2"); const fw = c.measureText("FITNESS ").width; text("PRO", 72 + fw, 118, 34, 900, "#FF7062");
  if (name) text(name, W - 72, 118, 32, 600, "#A2A5AB", "right");
  text(fmtMonth(new Date(y, m, 1)), 72, 214, 72, 900, "#F4F4F2");
  text("Aylıq məşq hesabatı", 72, 262, 32, 500, "#A2A5AB");
  const cells: [string, string][] = [["Məşq günü", String(r.workouts)], ["Qaldırılan çəki", fmtKg(r.volume)], ["Tamamlanan set", String(r.sets)], ["Məşq müddəti", r.minutes ? fmtMinutes(r.minutes) : "—"]];
  cells.forEach(([k, v], i) => {
    const x = 72 + (i % 2) * 480, yy = 310 + Math.floor(i / 2) * 190;
    box(c, x, yy, 456, 166, 28, i === 0 ? "#D63A2F" : "#1E2024");
    text(k, x + 32, yy + 54, 28, 600, i === 0 ? "rgba(255,255,255,.85)" : "#A2A5AB"); text(v, x + 32, yy + 126, 58, 900, "#FFFFFF");
  });
  // the month as dots: a filled dot is a training day
  const days = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7, rows = Math.ceil((lead + days) / 7);
  box(c, 72, 704, 456, 86 + rows * 56, 28, "#1E2024"); text("Məşq günləri", 104, 754, 28, 600, "#A2A5AB");
  for (let d = 1; d <= days; d++) {
    const i = lead + d - 1, x = 104 + (i % 7) * 58 + 22, yy = 798 + Math.floor(i / 7) * 56, on = r.days.includes(d);
    c.beginPath(); c.arc(x, yy, 22, 0, 7); c.fillStyle = on ? "#D63A2F" : "#2A2D32"; c.fill();
    text(String(d), x, yy + 7, 20, on ? 800 : 500, on ? "#FFF" : "#8A8D93", "center");
  }
  box(c, 552, 704, 456, 86 + rows * 56, 28, "#1E2024"); text(`Yeni rekordlar · ${r.records.length}`, 584, 754, 28, 600, "#A2A5AB");
  const shown = r.records.slice(0, rows > 5 ? 4 : 3);
  shown.forEach((x, i) => { c.font = `700 26px ${FONT}`; const yy = 810 + i * 84; text(fit(c, EX_MAP[x.exId].name, 392), 584, yy, 26, 700, "#F4F4F2"); text(`${x.before} → ${x.weight} kq`, 584, yy + 36, 28, 800, "#FBBF24"); });
  if (!shown.length) text("Növbəti ay sənindir", 584, 812, 28, 600, "#F4F4F2");
  const top = 704 + 86 + rows * 56 + 24, dv = r.prev.volume ? Math.round((r.volume / r.prev.volume - 1) * 100) : 0;
  const lines = [r.muscle ? `Ən çox işlənən əzələ: ${r.muscle}` : "", r.prev.workouts ? `Əvvəlki ay: ${r.prev.workouts} məşq günü${dv ? `, çəki ${dv > 0 ? "+" : "−"}${Math.abs(dv)}%` : ""}` : ""].filter(Boolean);
  lines.forEach((l, i) => text(l, 72, top + 40 + i * 48, 32, 600, "#F4F4F2"));
  text("ssirac.github.io/fitness-pro", W / 2, H - 40, 26, 500, "#A2A5AB", "center");
}

/** One month of training as a picture that can be shared or saved. */
export default function MonthReport() {
  const { state } = useStore();
  const now = new Date(), [cur, setCur] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const ref = useRef<HTMLCanvasElement>(null), [msg, setMsg] = useState("");
  const y = cur.getFullYear(), m = cur.getMonth(), r = useMemo(() => monthReport(state, y, m), [state, y, m]);
  const last = y === now.getFullYear() && m === now.getMonth(), file = `fitness-pro-${y}-${String(m + 1).padStart(2, "0")}.png`;
  useEffect(() => { setMsg(""); if (ref.current && r.workouts) draw(ref.current, r, y, m, state.prefs.name.trim()); }, [r, y, m, state.prefs.name]);
  const blob = () => new Promise<Blob | null>(ok => ref.current!.toBlob(ok, "image/png"));
  const save = (b: Blob) => { const a = document.createElement("a"), url = URL.createObjectURL(b); a.href = url; a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); setMsg("Şəkil yükləndi."); };
  const share = async () => {
    const b = await blob(); if (!b) return;
    const f = new File([b], file, { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: "Aylıq məşq hesabatım" }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    save(b);
  };
  const go = (d: number) => setCur(new Date(y, m + d, 1));
  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="Aylıq hesabat">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-bold">Aylıq hesabat</h2>
        <div className="flex items-center gap-1"><button aria-label="Əvvəlki ayın hesabatı" onClick={() => go(-1)} className="grid h-9 w-9 place-items-center rounded-lg bg-card2"><ChevronLeft size={18} /></button>
          <span className="min-w-28 text-center text-sm font-semibold">{fmtMonth(cur)}</span>
          <button aria-label="Növbəti ayın hesabatı" onClick={() => go(1)} disabled={last} className="grid h-9 w-9 place-items-center rounded-lg bg-card2 disabled:opacity-40"><ChevronRight size={18} /></button></div>
      </div>
      {!r.workouts ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-mut">Bu ayda qeyd edilmiş məşq yoxdur. İlk məşqdən sonra paylaşıla bilən hesabat burada hazır olacaq.</p> : (
        <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,320px)_1fr]">
          <canvas ref={ref} role="img" aria-label={`${fmtMonth(cur)}: ${r.workouts} məşq günü, ${r.sets} set, ${fmtKg(r.volume)}, ${r.records.length} yeni rekord`} className="w-full rounded-2xl border border-line" />
          <div className="space-y-3">
            <p className="text-sm text-mut">Məşq günləri, qaldırılan çəki və rekordların bir şəkildə. Dostlarına göndər və ya yadda saxla.</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => void share()} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold"><Share2 size={16} /> Paylaş</button>
              <button onClick={async () => { const b = await blob(); if (b) save(b); }} className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold hover:border-acc"><Download size={16} /> Şəkli yüklə</button>
            </div>
            {msg && <p role="status" className="text-sm font-semibold text-emerald-400">{msg}</p>}
          </div>
        </div>)}
    </section>
  );
}
