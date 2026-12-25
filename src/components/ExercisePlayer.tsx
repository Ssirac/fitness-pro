import { useEffect, useRef, useState } from "react";
import { Box, Pause, Play, RotateCcw } from "lucide-react";
import type { Viewer } from "../lib/viewer3d";
import { phaseAt, type Clip } from "../data/videos";
import { TEMPO } from "../data/anims";

const PHASE = { up: "Güc ver · nəfəs ver", down: "Yavaş qaytar · nəfəs al" };
/** Stretches start with the slow half, and that half is the stretch itself. */
const STRETCH = { up: "Rahatla · nəfəs al", down: "Yavaş dartın · nəfəs ver" };

/** The animation with pause, slow motion and a live cue for the current half of the repetition. */
export default function ExercisePlayer({ clip, name }: { clip: Clip; name: string }) {
  const ref = useRef<HTMLVideoElement>(null), canvas = useRef<HTMLCanvasElement>(null), viewer = useRef<Viewer | null>(null);
  const [view3d, setView3d] = useState(false), [status, setStatus] = useState<"load" | "ok" | "fail">("load");
  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [playing, setPlaying] = useState(!calm), [slow, setSlow] = useState(false);
  const [phase, setPhase] = useState<"up" | "down">(clip.lowerFirst ? "down" : "up");

  const stretch = clip.src.includes("/st_");

  // three.js and the model are only downloaded when the 3D view is opened
  useEffect(() => {
    if (!view3d) return;
    let gone = false;
    setStatus("load");
    const id = clip.src.split("/").pop()!.replace(".mp4", "");
    import("../lib/viewer3d").then(m => m.createViewer(canvas.current!, id)).then(v => {
      if (gone) return v.destroy();
      viewer.current = v; setStatus("ok");
    }).catch(() => { if (!gone) setStatus("fail"); });
    return () => { gone = true; viewer.current?.destroy(); viewer.current = null; };
  }, [view3d, clip]);

  useEffect(() => {
    const v = viewer.current;
    if (v) { v.playing = playing; v.speed = slow ? .5 : 1; }
  }, [playing, slow, status]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.playbackRate = slow ? .5 : 1;
    if (playing) el.play()?.catch(() => setPlaying(false));
    else el.pause();
  }, [playing, slow, view3d]);

  useEffect(() => {
    if (clip.lowerFirst === undefined || !playing) return;
    let id = 0;
    const tick = () => {
      const t = viewer.current ? viewer.current.time % (TEMPO.up + TEMPO.down + 2 * TEMPO.pause) : ref.current?.currentTime;
      if (t !== undefined) setPhase(phaseAt(t, clip.lowerFirst!));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [clip, playing, view3d]);

  return (
    <div className="bg-stage">
      {view3d ? (
        <div className="relative">
          {/* a fresh canvas per exercise: a released WebGL context cannot be reused */}
          <canvas key={clip.src} ref={canvas} aria-label={`${name}: fırladıla bilən 3D model`} className="block aspect-[4/3] w-full cursor-grab touch-none active:cursor-grabbing sm:aspect-video" />
          {status !== "ok" && <p role="status" className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-black/70">{status === "load" ? "3D model yüklənir…" : "3D baxış açılmadı. İnterneti və brauzerin WebGL dəstəyini yoxla."}</p>}
          {status === "ok" && <p className="pointer-events-none absolute bottom-2 left-1/2 w-max -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white">Fırlatmaq üçün sürüşdür · yaxınlaşdırmaq üçün iki barmaq / təkər</p>}
        </div>
      ) : (
        <video ref={ref} src={clip.src} poster={clip.poster} muted loop playsInline preload="auto" aria-label={`${name} 3D animasiyası`}
          onClick={() => setPlaying(v => !v)} className="block aspect-video w-full cursor-pointer object-contain" />
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line bg-card px-4 py-2.5">
        <button onClick={() => setPlaying(v => !v)} aria-label={playing ? "Dayandır" : "Oynat"} className="grid h-9 w-9 place-items-center rounded-full btn-grad">
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <button onClick={() => setSlow(v => !v)} aria-pressed={slow} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${slow ? "border-acc bg-acc/20 text-acc2" : "border-line bg-card2 text-mut"}`}>0.5× yavaş</button>
        <button onClick={() => setView3d(v => !v)} aria-pressed={view3d} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${view3d ? "border-acc bg-acc/20 text-acc2" : "border-line bg-card2 text-mut"}`}><Box size={14} /> 3D fırlat</button>
        {view3d && <button onClick={() => viewer.current?.reset()} aria-label="Kameranı sıfırla" className="grid h-8 w-8 place-items-center rounded-full border border-line bg-card2 text-mut"><RotateCcw size={14} /></button>}
        {clip.lowerFirst !== undefined && (
          <span className={`ml-auto rounded-full px-3 py-1.5 text-xs font-bold ${phase === "up" ? "bg-acc text-white" : "bg-card2 text-tx"}`}>{(stretch ? STRETCH : PHASE)[phase]}</span>
        )}
      </div>
      {clip.lowerFirst !== undefined && !stretch && <p className="bg-card px-4 pb-3 text-[11px] text-mut">Temp: güc fazası {TEMPO.up} san, qayıdış {TEMPO.down} san. Ümumi qaydadır; ağır çəkidə gövdəni sıxıb nəfəsi nəzarətdə saxla.</p>}
    </div>
  );
}
