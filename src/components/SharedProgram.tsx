import { useEffect, useState } from "react";
import { EX_MAP } from "../data/exercises";
import type { Program } from "../types";
import { decodeProgram } from "../lib/share";
import { useStore } from "../store";

/** Opening a share link shows the program first; nothing is saved until the person agrees. */
export default function SharedProgram({ onAdded }: { onAdded: () => void }) {
  const { dispatch } = useStore();
  const [p, setP] = useState<Program | null>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const read = () => {
      if (!location.hash.startsWith("#p=")) return;
      const found = decodeProgram(location.hash);
      setP(found); setBad(!found);
      history.replaceState(null, "", location.pathname + location.search);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (!p && !bad) return null;
  const close = () => { setP(null); setBad(false); };
  return (
    <div className="fixed inset-0 z-[95] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6">
      <div role="dialog" aria-modal="true" aria-label="Paylaşılan proqram" className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-card p-5 sm:max-w-md sm:rounded-3xl">
        <div className="text-xs font-bold uppercase tracking-wider text-acc2">Səninlə paylaşılan proqram</div>
        {p ? (
          <>
            <h2 className="break-words text-xl font-extrabold">{p.name}</h2>
            {p.days.map((d, n) => (
              <div key={n} className="mt-3">
                <div className="text-sm font-bold">{d.name}</div>
                <ul className="text-sm text-mut">{d.items.map(i => <li key={i.uid} className="flex justify-between gap-2"><span className="min-w-0 truncate">{EX_MAP[i.exId].name}</span><span className="shrink-0">{i.sets} × {i.reps}</span></li>)}</ul>
              </div>
            ))}
          </>
        ) : <p className="mt-2 text-sm">Link natamam və ya zədəlidir. Göndərəndən yenidən istə.</p>}
        <div className="mt-5 flex gap-2">
          {p && <button onClick={() => { dispatch({ t: "saveProgram", program: p }); close(); onAdded(); }} className="flex-1 rounded-2xl btn-grad py-3 text-sm font-bold">Proqramlarıma əlavə et</button>}
          <button onClick={close} className="flex-1 rounded-2xl border border-line bg-card2 py-3 text-sm font-semibold">Bağla</button>
        </div>
      </div>
    </div>
  );
}
