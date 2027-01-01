import { useRef, useState } from "react";
import { AlertTriangle, Download, ExternalLink, Share2, Upload, Moon, RotateCcw, Sun, Trash2 } from "lucide-react";
import { BASE, EXTRA_DAY } from "../data/program";
import CloudCard from "../components/CloudCard";
import InstallCard from "../components/InstallCard";
import OfflineCard from "../components/OfflineCard";
import StorageStatus from "../components/StorageStatus";
import ScheduleEditor from "../components/ScheduleEditor";
import GymCard from "../components/GymCard";
import PauseCard from "../components/PauseCard";
import NotifyToggle from "../components/NotifyToggle";
import Reminders from "../components/Reminders";
import { EX_MAP } from "../data/exercises";
import { useStore } from "../store";
import { logsBack, useUndo } from "../undo";
import { clearPhotos } from "../lib/photos";
import { weekKey } from "../lib/progress";
import { canShareBackup, downloadBackup, parseBackup, shareBackup } from "../lib/backup";

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="rounded-2xl border border-line bg-card p-5"><h2 className="mb-4 text-lg font-bold">{title}</h2>{children}</section>;

export default function Settings() {
  const { state, dispatch } = useStore(), undo = useUndo();
  const [confirm, setConfirm] = useState<null | "week" | "all">(null);
  const p = state.prefs;
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const onFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 5_000_000) return setMsg({ ok: false, text: "Fayl çox böyükdür." });
    const parsed = parseBackup(await f.text());
    if (!parsed) return setMsg({ ok: false, text: "Bu, FITNESS PRO ehtiyat faylı deyil." });
    dispatch({ t: "replaceAll", state: parsed });
    setMsg({ ok: true, text: "Məlumat bərpa olundu." });
    if (fileRef.current) fileRef.current.value = "";
  };
  const reset = (what: "week" | "all") => {
    setConfirm(null);
    if (what === "all") { dispatch({ t: "resetAll" }); void clearPhotos().catch(() => setMsg({ ok: false, text: "Şəkillər silinmədi. Yenidən cəhd et." })); return; }
    const wk = weekKey(), back = logsBack(state, wk);
    dispatch({ t: "resetWeek", wk });
    undo("Bu həftə sıfırlandı", () => dispatch(back));
  };
  const ids = [...new Set([...BASE, EXTRA_DAY].flatMap(d => d.items.map(i => i.exId)))];
  const setW = (id: string, v: string) => { const n = parseFloat(v.replace(",", ".")); dispatch({ t: "setWeight", exId: id, v: v.trim() === "" || isNaN(n) || n < 0 ? null : n }); };

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-black">Tənzimləmələr</h1><p className="text-mut">Seçimlər bu cihazda saxlanılır.</p></header>

      <Card title="Seçimlər">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm text-mut">Adın
            <input value={p.name} maxLength={24} onChange={e => dispatch({ t: "prefs", p: { name: e.target.value } })} placeholder="İstəyə bağlı" className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx" /></label>
          <div className="text-sm text-mut">Tema
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(["dark", "light"] as const).map(t => (
                <button key={t} onClick={() => dispatch({ t: "prefs", p: { theme: t } })} aria-pressed={p.theme === t}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold ${p.theme === t ? "btn-grad border-transparent" : "border-line bg-card2 text-tx"}`}>
                  {t === "dark" ? <Moon size={16} /> : <Sun size={16} />}{t === "dark" ? "Tünd" : "Açıq"}</button>))}
            </div></div>
          <div className="flex items-center justify-between rounded-xl border border-line bg-card2 px-4 py-3 text-sm">
            <div><div className="font-semibold text-tx">Animasiyalı nümayişlər</div><div className="text-xs text-mut">Hərəkət kadrları arasında keçid</div></div>
            <input type="checkbox" checked={p.animate} onChange={e => dispatch({ t: "prefs", p: { animate: e.target.checked } })} className="h-5 w-5 accent-acc" aria-label="Animasiyalı nümayişlər" />
          </div>
        </div>
      </Card>


      <Card title="Məşq günləri"><ScheduleEditor /></Card>

      <Card title="Xatırlatma"><Reminders /></Card>

      <Card title="Fasilə"><PauseCard /></Card>

      <Card title="Zalımın çəkiləri"><GymCard /></Card>

      <Card title="Məşq zamanı">
        <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card2 px-4 py-3 text-sm">
          <span><span className="block font-semibold text-tx">Ekran sönməsin</span><span className="text-xs text-mut">"Məşq" səhifəsi açıq olanda (brauzer dəstəkləyirsə)</span></span>
          <input type="checkbox" checked={p.keepAwake} onChange={e => dispatch({ t: "prefs", p: { keepAwake: e.target.checked } })} className="h-5 w-5 accent-acc" />
        </label>
      </Card>

      <Card title="İstirahət taymeri">
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="text-sm text-mut">Standart istirahət
            <select value={p.restSeconds} onChange={e => dispatch({ t: "prefs", p: { restSeconds: +e.target.value } })} className="mt-1 w-full rounded-xl border border-line bg-card2 px-3 py-2.5 text-tx">
              {[30, 45, 60, 90, 120, 180].map(n => <option key={n} value={n}>{n >= 120 ? n / 60 + " dəq" : n + " san"}</option>)}</select></label>
          <div className="flex items-center justify-between rounded-xl border border-line bg-card2 px-4 py-3 text-sm sm:col-span-1">
            <div><div className="font-semibold text-tx">Avtomatik başlat</div><div className="text-xs text-mut">Hərəkəti tamamlayanda</div></div>
            <input type="checkbox" checked={p.autoRest} onChange={e => dispatch({ t: "prefs", p: { autoRest: e.target.checked } })} className="h-5 w-5 accent-acc" aria-label="İstirahət taymerini avtomatik başlat" /></div>
          <div className="flex items-center justify-between rounded-xl border border-line bg-card2 px-4 py-3 text-sm">
            <div><div className="font-semibold text-tx">Səs və vibrasiya</div><div className="text-xs text-mut">Sonda siqnal</div></div>
            <input type="checkbox" checked={p.restSound} onChange={e => dispatch({ t: "prefs", p: { restSound: e.target.checked } })} className="h-5 w-5 accent-acc" aria-label="Taymer səsi" /></div>
        </div>
        <NotifyToggle />
      </Card>

      <Card title="Məşq çəkiləri (kq)">
        <p className="mb-4 text-sm text-mut">Hər hərəkət üçün təklif olunan standart çəki. Çəki yazdıqca avtomatik yenilənir.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ids.map(id => (
            <label key={id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card2 px-3 py-2 text-sm">
              <span className="truncate">{EX_MAP[id].name}</span>
              <input type="number" min={0} step={0.5} inputMode="decimal" value={state.weights[id] ?? ""} placeholder="—" onChange={e => setW(id, e.target.value)} aria-label={`${EX_MAP[id].name} çəkisi`}
                className="w-20 rounded-lg border border-line bg-card px-2 py-1.5 text-right font-semibold text-tx" />
            </label>
          ))}
        </div>
      </Card>

      <Card title="Telefona quraşdır"><InstallCard /></Card>

      <Card title="Oflayn istifadə"><OfflineCard /></Card>

      <Card title="Ehtiyat nüsxə">
        <CloudCard />
        <StorageStatus />
        <p className="mb-4 text-sm text-mut">Məlumat yalnız bu brauzerdə saxlanılır. Telefonu dəyişəndə və ya brauzeri təmizləyəndə itməsin deyə vaxtaşırı faylı yüklə. İrəliləyiş şəkilləri bu fayla daxil deyil.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => { downloadBackup(state); dispatch({ t: "prefs", p: { lastBackup: Date.now() } }); }} className="flex items-center gap-2 rounded-xl btn-grad px-4 py-2.5 text-sm font-bold"><Download size={16} /> Fayl kimi yüklə</button>
          <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold hover:border-acc"><Upload size={16} /> Fayldan bərpa et</button>
          {canShareBackup(state) && <button onClick={async () => { if (await shareBackup(state)) dispatch({ t: "prefs", p: { lastBackup: Date.now() } }); }} className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold hover:border-acc"><Share2 size={16} /> Drive / mesajla göndər</button>}
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-label="Ehtiyat faylını seç" onChange={e => onFile(e.target.files?.[0])} />
        </div>
        {msg && <p role="status" className={`mt-3 text-sm font-semibold ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.text}</p>}
      </Card>

      <Card title="İrəliləyişi sıfırla">
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setConfirm("week")} className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold hover:border-acc"><RotateCcw size={16} /> Bu həftəni sıfırla</button>
          <button onClick={() => setConfirm("all")} className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-400"><Trash2 size={16} /> Bütün məlumatı sil</button>
        </div>
        {confirm && (
          <div role="alertdialog" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
            <AlertTriangle className="text-amber-400" size={20} />
            <span className="flex-1">{confirm === "week" ? "Bu həftənin bütün tamamlanmış hərəkətləri, çəkiləri və təkrarları silinsin?" : "Bütün irəliləyiş, tarixçə, çəki, seçimlər və irəliləyiş şəkilləri silinsin? Bu geri qaytarılmır."}</span>
            <button onClick={() => setConfirm(null)} className="rounded-lg bg-card2 px-4 py-2 font-semibold">Ləğv et</button>
            <button onClick={() => reset(confirm)} className="rounded-lg bg-red-500 px-4 py-2 font-bold text-white">Təsdiqlə</button>
          </div>
        )}
      </Card>

      <Card title="Haqqında">
        <p className="text-sm text-mut">FITNESS PRO v1.23 — oflayn işləyən (PWA), məlumatı yalnız sənin cihazında saxlayan həftəlik məşq proqramı. Bu tətbiq tibbi məsləhət deyil; ağrı hiss etsən məşqi dayandır və mütəxəssisə müraciət et.</p>
      </Card>

      <Card title="Mənbələr və lisenziyalar">
        <ul className="space-y-3 text-sm">
          <li><a className="inline-flex items-center gap-1 font-semibold text-acc2 underline" href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer">yuhonas/free-exercise-db <ExternalLink size={13} /></a><div className="text-mut">Hərəkət şəkillərinin böyük hissəsi (kitabxana daxil) — Unlicense (ictimai domen).</div></li>
          <li><a className="inline-flex items-center gap-1 font-semibold text-acc2 underline" href="https://github.com/RepDB/exercise-dataset" target="_blank" rel="noopener noreferrer">RepDB/exercise-dataset <ExternalLink size={13} /></a><div className="text-mut">Hanging Knee Raise illüstrasiyası — pulsuz səviyyə, istinad tələb olunur: “Exercise data by <a className="underline" href="https://repdb.co" target="_blank" rel="noopener noreferrer">RepDB (repdb.co)</a>”.</div></li>
          <li><a className="inline-flex items-center gap-1 font-semibold text-acc2 underline" href="https://github.com/alejacre/open-exercise-animations" target="_blank" rel="noopener noreferrer">alejacre/open-exercise-animations <ExternalLink size={13} /></a><div className="text-mut">3D hərəkət animasiyaları (media CC0). Bir hissəsi onun modeli əsasında Blender-də düzəldilib və ya yenidən hazırlanıb. 3D baxış üçün bədən modeli OpenGym3D-dəndir (MIT), Farmer's Walk yerişi oradakı CC0 klipdən köçürülüb; three.js (MIT) ilə göstərilir.</div></li>
          <li><a className="inline-flex items-center gap-1 font-semibold text-acc2 underline" href="https://www.youtube.com/@ScottHermanFitness" target="_blank" rel="noopener noreferrer">YouTube izah videoları <ExternalLink size={13} /></a><div className="text-mut">Peşəkar videoların çoxu ScottHermanFitness kanalındandır; hər videonun altında müəllifi yazılıb. Videolar YouTube-dan yerləşdirilir, kopyalanmır və internet tələb edir. Pleyeri yalnız “play” basanda yüklənir.</div></li>
          <li className="text-mut">İnterfeys React, Tailwind CSS, Framer Motion (motion.dev), Lucide və Recharts ilə qurulub — hamısı MIT lisenziyalıdır.</li>
          <li className="text-mut">plataformafitness/exercises-library yoxlanıldı, lakin istifadə edilmədi: GIF-lər © Gym Visual-dır və sərbəst istifadə üçün deyil.</li>
        </ul>
      </Card>
    </div>
  );
}
