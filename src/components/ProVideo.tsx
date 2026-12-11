import { useState } from "react";
import { Play, WifiOff } from "lucide-react";

/** A how-to video from its author's own YouTube channel. Nothing is loaded from YouTube's player until the user presses play. */
export default function ProVideo({ id, channel, name }: { id: string; channel: string; name: string }) {
  const [on, setOn] = useState(false);
  const [noThumb, setNoThumb] = useState(false);
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  return (
    <div className="relative w-full bg-black" style={{ aspectRatio: "16 / 9" }}>
      {on ? (
        <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={`${name}: peşəkar izah (${channel})`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" />
      ) : offline ? (
        <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-white/80">
          <div><WifiOff className="mx-auto mb-2" size={30} />Bu video üçün internet lazımdır.</div>
        </div>
      ) : (
        <button onClick={() => setOn(true)} className="group absolute inset-0 h-full w-full" aria-label={`${name}: peşəkar videonu başlat`}>
          {!noThumb && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" referrerPolicy="no-referrer" onError={() => setNoThumb(true)} className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />}
          <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full btn-grad transition group-hover:scale-110"><Play size={28} fill="currentColor" className="ml-1" /></span>
          <span className="absolute bottom-3 left-3 max-w-[85%] truncate rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">{channel} · YouTube</span>
        </button>
      )}
    </div>
  );
}
