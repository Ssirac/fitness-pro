import { motion } from "framer-motion";
import { PROGRAM } from "../data/program";
import { dayMuscles } from "../lib/muscleDays";
import { useStore } from "../store";
import { dayIn, weekKey } from "../lib/progress";
import Bar from "./Bar";

/** What is trained on each day: one card per workout, bars compare sets inside that day. */
export default function MuscleDays({ onOpenDay }: { onOpenDay: (id: string) => void }) {
  const { state } = useStore(), wk = weekKey();
  return (
    <section aria-label="Günlər üzrə əzələlər">
      <h2 className="mb-3 text-lg font-bold">Hansı gün hansı əzələ işləyir</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PROGRAM.map((d, n) => {
          const list = dayMuscles(dayIn(state, wk, d)), max = Math.max(1, ...list.map(m => m.sets));
          return (
            <motion.button key={d.id} onClick={() => onOpenDay(d.id)} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: n * .06 }} whileHover={{ y: -4 }}
              className="flex h-full flex-col justify-start rounded-2xl border border-line bg-card p-5 text-left transition-colors hover:border-acc/60">
              <span className="block text-sm text-mut">{d.name}</span><span className="block text-lg font-extrabold">{d.focus}</span>
              <span className="mt-4 block space-y-3">
                {list.map(m => (
                  <span key={m.group} className="block">
                    <span className="mb-1 flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0"><b>{m.group}</b>{m.targets.length > 0 && <span className="ml-1.5 text-xs text-mut">{m.targets.join(", ")}</span>}</span><span className="shrink-0 text-xs text-mut">{m.sets} set</span></span>
                    <Bar pct={(m.sets / max) * 100} className="h-1.5" />
                  </span>))}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
