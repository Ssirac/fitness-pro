import { useState } from "react";
import { canNotify, notifyOn, setNotify } from "../lib/notify";

/** "Rest is over" as a phone notification while another app is open. */
export default function NotifyToggle() {
  const [on, setOn] = useState(notifyOn), [msg, setMsg] = useState("");
  const can = canNotify(), apple = /iPhone|iPad/.test(navigator.userAgent);
  const flip = async (v: boolean) => { const r = await setNotify(v); setOn(r === "on"); setMsg(r === "denied" ? "Brauzer icazə vermədi. Saytın ayarlarında bildirişlərə icazə ver, sonra yenidən yoxla." : ""); };
  return (
    <div className="mt-4">
      <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card2 px-4 py-3 text-sm">
        <span><span className="block font-semibold text-tx">İstirahət bitəndə bildiriş</span><span className="text-xs text-mut">{can ? "Başqa tətbiqdə olanda. Ekran kilidlidirsə, telefon bildirişi gecikdirə və ya göstərməyə bilər." : apple ? "iPhone-da əvvəl tətbiqi ana ekrana əlavə et." : "Bu brauzer bildirişləri dəstəkləmir."}</span></span>
        <input type="checkbox" checked={on} disabled={!can} onChange={e => void flip(e.target.checked)} className="h-5 w-5 shrink-0 accent-acc" />
      </label>
      {msg && <p role="alert" className="mt-2 text-sm font-semibold text-amber-400">{msg}</p>}
    </div>
  );
}
