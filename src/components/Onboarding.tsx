import { AnimatePresence } from "framer-motion";
import { useStore } from "../store";
import type { AppState } from "../types";
import PlanWizard from "./PlanWizard";
import Sheet from "./Sheet";

/** Only someone who has never used the app sees the guide; any saved data means it is not the first visit. */
export const isFirstVisit = (s: AppState) => !s.prefs.intro && !s.program && !s.favs.length
  && [s.logs, s.weights, s.custom, s.programs, s.templates, s.notes].every(o => Object.keys(o).length === 0);

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore();
  const skip = () => dispatch({ t: "prefs", p: { intro: true } });
  return (
    <AnimatePresence>
      {isFirstVisit(state) && (
        <Sheet title="FITNESS PRO" hint="4 qısa addım" onClose={skip}>
          <PlanWizard welcome onDone={onDone} />
          <button onClick={skip} className="mt-3 w-full py-2 text-sm font-semibold text-mut hover:text-tx">Keç, standart proqramla başlayım</button>
        </Sheet>
      )}
    </AnimatePresence>
  );
}
