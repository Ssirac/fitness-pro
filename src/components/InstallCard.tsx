import { CheckCircle2, Smartphone } from "lucide-react";
import { install, useInstall } from "../lib/install";

export default function InstallCard() {
  const st = useInstall();
  if (st === "installed") return <p className="flex items-center gap-2 text-sm font-semibold text-emerald-400"><CheckCircle2 size={18} /> Tətbiq kimi quraşdırılıb.</p>;
  return (
    <div className="space-y-3 text-sm">
      <p className="text-mut">Telefonun əsas ekranına əlavə et: ayrıca tətbiq kimi açılır, internetsiz də işləyir.</p>
      {st === "ready" ? <button onClick={() => void install()} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 font-bold"><Smartphone size={16} /> Telefona quraşdır</button>
        : st === "ios" ? <p className="rounded-xl bg-card2 px-3 py-2.5">Safari-də aşağıdakı <b>Paylaş</b> düyməsinə, sonra <b>"Əsas ekrana əlavə et"</b> seçiminə toxun.</p>
        : <p className="rounded-xl bg-card2 px-3 py-2.5">Brauzerin menyusunu (⋮) aç və <b>"Tətbiqi quraşdır"</b> və ya <b>"Əsas ekrana əlavə et"</b> seç.</p>}
    </div>
  );
}
