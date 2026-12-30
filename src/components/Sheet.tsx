import { useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

/** A bottom sheet on phones, a centred dialog on wide screens. Wrap in AnimatePresence. */
export default function Sheet({ title, hint, onClose, children }: { title: string; hint?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-line bg-card sm:max-w-xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 p-5 pb-3">
          <div className="min-w-0"><h2 className="text-xl font-extrabold">{title}</h2>{hint && <p className="text-xs text-mut">{hint}</p>}</div>
          <button autoFocus onClick={onClose} aria-label="Bağla" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-card2 hover:border-acc"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),20px)]">{children}</div>
      </motion.div>
    </motion.div>
  );
}
