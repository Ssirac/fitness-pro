import { useEffect, useRef, useSyncExternalStore } from "react";
import { Cloud, LogOut, RefreshCw } from "lucide-react";
import { cloudAvailable, connect, getStatus, sdk, signIn, signOut, subscribe, syncNow } from "../lib/cloud";
import { useStore } from "../store";

export default function CloudCard() {
  const { state, dispatch } = useStore();
  const ref = useRef(state);
  ref.current = state;
  const s = useSyncExternalStore(subscribe, getStatus);
  useEffect(() => { // load early so the sign-in window opens straight from the tap
    if (cloudAvailable) void sdk().then(() => connect({ get: () => ref.current, apply: n => { ref.current = n; dispatch({ t: "replaceAll", state: n }); } })).catch(() => { /* offline */ });
  }, [dispatch]);
  if (!cloudAvailable) return null;
  const btn = "flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2.5 text-sm font-semibold hover:border-acc";
  return (
    <div className="mb-4 rounded-xl border border-acc/40 bg-acc/10 p-4 text-sm">
      <div className="flex items-center gap-2 font-semibold"><Cloud size={18} /> Bulud sinxronu</div>
      {s.user ? (
        <>
          <p className="mt-1 break-words text-mut">{s.user} · {s.busy ? "sinxronlaşır…" : s.at ? `son sinxron ${new Date(s.at).toTimeString().slice(0, 5)}` : "gözləyir"}</p>
          <p className="mt-1 text-xs text-mut">Burada nəyi silsən, buluddan da silinir.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btn} onClick={() => void syncNow()}><RefreshCw size={16} /> İndi sinxronlaşdır</button>
            <button className={btn} onClick={() => void signOut()}><LogOut size={16} /> Çıxış</button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-mut">Google ilə daxil ol: məlumatın özü saxlanacaq, telefonda və kompüterdə eyni olacaq.</p>
          <button className="mt-3 rounded-xl bg-acc px-4 py-2.5 text-sm font-semibold text-white" onClick={() => void signIn()}>Google ilə daxil ol</button>
        </>
      )}
      {s.error && <p role="alert" className="mt-2 text-amber-400">{s.error}</p>}
    </div>
  );
}
