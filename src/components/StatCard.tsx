import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
interface Props { icon: LucideIcon; label: string; value: string | number; hint?: string; }
export default function StatCard({ icon: Icon, label, value, hint }: Props) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line bg-card p-4">
      <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-acc/20 text-acc2"><Icon size={20} /></div>
      <div className="text-2xl font-extrabold tabular-nums">{value}</div>
      <div className="text-sm text-mut">{label}</div>
      {hint && <div className="mt-1 text-xs text-acc2">{hint}</div>}
    </motion.div>
  );
}
