import { motion } from "framer-motion";

/** Progress bar that grows to its value, with a soft glow. */
export default function Bar({ pct, label, className = "h-2.5" }: { pct: number; label?: string; className?: string }) {
  const v = Math.min(100, Math.max(0, pct));
  return (
    <span className={`block rounded-full bg-black/25 ${className}`} {...(label ? { role: "progressbar", "aria-label": label, "aria-valuenow": Math.round(v), "aria-valuemin": 0, "aria-valuemax": 100 } : { "aria-hidden": true })}>
      <motion.span initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ type: "spring", stiffness: 90, damping: 20 }} className={`block h-full rounded-full bg-gradient-to-r from-acc to-acc2 ${v > 0 ? "glow" : ""}`} />
    </span>
  );
}
