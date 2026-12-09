import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

/** Appears when a newer version has been installed in the background. */
export default function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const show = () => setReady(true);
    window.addEventListener("fp-update", show);
    return () => window.removeEventListener("fp-update", show);
  }, []);
  if (!ready) return null;
  return (
    <div role="status" className="fixed inset-x-3 top-3 z-[99] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-acc/50 bg-card px-4 py-3 shadow-2xl">
      <span className="text-sm font-semibold">Yeni versiya hazırdır</span>
      <button onClick={() => location.reload()} className="flex items-center gap-1.5 rounded-xl btn-grad px-4 py-2 text-sm font-bold"><RefreshCw size={14} /> Yenilə</button>
    </div>
  );
}
