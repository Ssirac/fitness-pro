import { Play } from "lucide-react";
import { youtubeOf } from "../data/youtube";

/** Marks exercises that have a how-to video. Place inside a `relative` parent. */
export default function VideoBadge({ exId }: { exId: string }) {
  if (!youtubeOf(exId)) return null;
  return <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white"><Play size={11} fill="currentColor" aria-hidden /> Video</span>;
}
