import { useEffect, useState } from "react";
import { Dumbbell } from "lucide-react";
import type { Exercise } from "../types";
import { useStore } from "../store";
import { videoOf } from "../data/videos";
import ExerciseVideo from "./ExerciseVideo";

interface Props { ex: Exercise; className?: string; eager?: boolean; controls?: boolean; }

/** The exercise clip where one exists, otherwise the two-frame nümayiş with skeleton loading and a graceful fallback. */
export default function ExerciseImage({ ex, className = "", eager, controls }: Props) {
  const { state } = useStore();
  const clip = videoOf(ex.id);
  const [broken, setBroken] = useState("");
  const [ok, setOk] = useState<[boolean, boolean]>([false, false]);
  const [bad, setBad] = useState<[boolean, boolean]>([false, false]);
  useEffect(() => { setOk([false, false]); setBad([false, false]); }, [ex.id]);
  const set = (arr: [boolean, boolean], i: 0 | 1): [boolean, boolean] => (i === 0 ? [true, arr[1]] : [arr[0], true]);
  const showFallback = bad[0];
  const animate = state.prefs.animate && ok[1] && !bad[1];

  if (clip && broken !== ex.id) return (
    <div className={`relative overflow-hidden bg-black ${className}`} style={{ aspectRatio: "3 / 2" }}>
      <ExerciseVideo key={ex.id} src={clip.src} label={`${ex.name} videosu`} play={state.prefs.animate} controls={controls} onError={() => setBroken(ex.id)} />
    </div>
  );

  return (
    <div className={`relative overflow-hidden bg-white ${className}`} style={{ aspectRatio: "3 / 2" }}>
      {!ok[0] && !showFallback && <div className="skeleton absolute inset-0" aria-hidden />}
      {showFallback ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#2a1450] to-[#9333EA] text-white" role="img" aria-label={`${ex.name} (şəkil əlçatan deyil)`}>
          <div className="text-center"><Dumbbell className="mx-auto mb-1" size={36} /><div className="text-xs font-semibold opacity-90">{ex.group}</div></div>
        </div>
      ) : (
        <>
          <img src={ex.frames[0]} alt={`${ex.name} nümayişi`} loading={eager ? "eager" : "lazy"} decoding="async"
            onLoad={() => setOk(o => set(o, 0))} onError={() => setBad(b => set(b, 0))}
            className="absolute inset-0 h-full w-full object-cover" />
          {!bad[1] && (
            <img src={ex.frames[1]} alt="" aria-hidden loading={eager ? "eager" : "lazy"} decoding="async"
              onLoad={() => setOk(o => set(o, 1))} onError={() => setBad(b => set(b, 1))}
              className={`absolute inset-0 h-full w-full object-cover ${animate ? "demo-f1" : "opacity-0"}`} />
          )}
        </>
      )}
    </div>
  );
}
