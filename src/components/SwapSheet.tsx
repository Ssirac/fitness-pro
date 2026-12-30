import { useMemo } from "react";
import { Replace } from "lucide-react";
import { SHOWN } from "../data/exercises";
import { swapsFor } from "../lib/swap";
import type { Exercise } from "../types";
import ExerciseImage from "./ExerciseImage";
import Sheet from "./Sheet";

/** The machine is taken: pick a stand-in for this week. */
export default function SwapSheet({ ex, today, onPick, onClose }: { ex: Exercise; today: string[]; onPick: (id: string) => void; onClose: () => void }) {
  const list = useMemo(() => swapsFor(ex, SHOWN, new Set(today)), [ex, today.join()]);
  return (
    <Sheet title="Hərəkəti əvəz et" hint={`${ex.name} yerinə, yalnız bu həftə. Əsas proqramın dəyişmir.`} onClose={onClose}>
      <ul className="divide-y divide-line">
        {list.map(e => (
          <li key={e.id}>
            <button onClick={() => onPick(e.id)} className="flex w-full items-center gap-3 py-2.5 text-left" aria-label={`${e.name} ilə əvəz et`}>
              <span className="block w-24 shrink-0 overflow-hidden rounded-lg"><ExerciseImage ex={e} className="w-full" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight">{e.name}</span><span className="block text-xs text-mut">{e.target} · {e.equipment}</span></span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-acc/50 bg-acc/10 text-acc2"><Replace size={17} /></span>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
