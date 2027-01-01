import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Undo2 } from "lucide-react";
import { useStore, type Action } from "./store";
import type { AppState, PlanItem } from "./types";

const TIME = 7000;
type Show = (text: string, back: () => void) => void;
const C = createContext<Show>(() => undefined);

/** Shows "Geri al" for a few seconds after something was removed. `back` puts it back. */
export const useUndo = () => useContext(C);

/** The action that brings a day's exercise list back; `next` is the list the change leaves behind. */
export const itemsBack = (s: AppState, dayId: string, next: PlanItem[]): Action => ({ t: "restoreItems", dayId, items: s.custom[dayId] ?? [], after: next.map(i => i.uid!) });
/** The action that brings logged exercises back as they are now. */
export const logsBack = (s: AppState, wk: string, keys = Object.keys(s.logs[wk] ?? {})): Action => ({ t: "restoreLogs", wk, logs: Object.fromEntries(keys.map(k => [k, s.logs[wk]?.[k]])) });

/** Removes one exercise from a day, with the way back. */
export function useRemoveItem() {
  const { state, dispatch } = useStore(), undo = useUndo();
  return (dayId: string, uid: string, name: string) => {
    const back = itemsBack(state, dayId, (state.custom[dayId] ?? []).filter(i => i.uid !== uid));
    dispatch({ t: "removeItem", dayId, uid });
    undo(`${name} çıxarıldı`, () => dispatch(back));
  };
}

export function UndoProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState<{ id: number; text: string; back: () => void } | null>(null);
  const show = useCallback<Show>((text, back) => setNow(n => ({ id: (n?.id ?? 0) + 1, text, back })), []);
  useEffect(() => {
    if (!now) return;
    const t = window.setTimeout(() => setNow(null), TIME);
    return () => window.clearTimeout(t);
  }, [now]);
  return (
    <C.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[146px] z-[80] flex justify-center lg:bottom-6">
        <AnimatePresence>
          {now && (
            <motion.div key="undo" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: .18 }}
              className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-line bg-card2 py-2 pl-4 pr-2 shadow-2xl shadow-black/40">
              <span className="min-w-0 truncate text-sm font-semibold">{now.text}</span>
              <button onClick={() => { now.back(); setNow(null); }} className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl btn-grad px-4 text-sm font-bold"><Undo2 size={16} /> Geri al</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </C.Provider>
  );
}
