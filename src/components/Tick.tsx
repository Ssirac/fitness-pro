import { AnimatePresence, motion } from "framer-motion";

/** A check mark that draws itself when `on` becomes true; ticks that were already there do not replay. */
export default function Tick({ on, size = 20 }: { on: boolean; size?: number }) {
  return (
    <span className="relative grid place-items-center">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {on ? <motion.path key="on" d="M5 12.5 10 17.5 19.5 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .28, ease: "easeOut" }} />
          : <path key="off" d="M5 12.5 10 17.5 19.5 7" opacity={.45} />}
      </svg>
      <AnimatePresence initial={false}>
        {on && <motion.span key="ring" aria-hidden="true" initial={{ scale: .6, opacity: .7 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: .5, ease: "easeOut" }} className="pointer-events-none absolute inset-0 rounded-full border-2 border-acc2" />}
      </AnimatePresence>
    </span>
  );
}
