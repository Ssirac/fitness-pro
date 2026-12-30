import { useState } from "react";
import { DownloadCloud } from "lucide-react";
import { BASE, EXTRA_DAY } from "../data/program";
import { EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { offlineSupported, saveOffline } from "../lib/offline";
import { compareOf } from "../data/wrong";
import { videoOf } from "../data/videos";

export default function OfflineCard() {
  const { state } = useStore();
  const [done, setDone] = useState(0), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const ids = new Set([...BASE, EXTRA_DAY].flatMap(d => d.items.map(i => i.exId)).concat(state.favs));
  const urls = [...new Set([...ids].flatMap(id => { const clip = videoOf(id), c = compareOf(id); return clip ? [clip.src, clip.poster, ...(c ? [c.badSrc, c.badPoster, c.goodSrc, c.goodPoster] : [])] : EX_MAP[id]?.frames ?? []; }))];
  const run = async () => {
    setBusy(true); setDone(0); setMsg("");
    try {
      const failed = await saveOffline(urls, setDone);
      setMsg(failed ? `${failed} fayl yüklənmədi. İnternet varkən yenidən cəhd et.` : "Hazırdır: bu fayllar internetsiz də açılacaq.");
    } catch { setMsg("Brauzer yaddaşa icazə vermədi."); }
    setBusy(false);
  };
  if (!offlineSupported()) return <p className="text-sm text-mut">Bu brauzer oflayn yaddaşı dəstəkləmir.</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-mut">Zalda internet zəifdirsə, proqram, əlavə məşq və sevimli hərəkətlərinin animasiyalarını ({ids.size} hərəkət) əvvəlcədən yüklə.</p>
      <button onClick={run} disabled={busy} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold disabled:opacity-50"><DownloadCloud size={16} /> {busy ? `Yüklənir ${done}/${urls.length}` : "Animasiyaları yüklə"}</button>
      {msg && <p role="status" className="text-sm font-semibold">{msg}</p>}
    </div>
  );
}
