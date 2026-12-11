import { useEffect, useRef, useState } from "react";

interface Props { src: string; label: string; play: boolean; controls?: boolean; onError: () => void; }

/** A silent looping clip that is only downloaded and played while it is on screen. */
export default function ExerciseVideo({ src, label, play, controls, onError }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false), [visible, setVisible] = useState(false);
  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const auto = play && !calm;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setNear(true); setVisible(true); return; }
    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting) setNear(true); }, { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el || !near) return;
    if (visible && auto) el.play().catch(() => { /* autoplay refused: the first frame stays */ });
    else el.pause();
  }, [near, visible, auto]);
  return (
    <video ref={ref} src={near ? `${src}#t=0.1` : undefined} muted loop playsInline preload="metadata" controls={controls}
      aria-label={label} onError={() => near && onError()}
      className={`absolute inset-0 h-full w-full ${controls ? "object-contain" : "object-cover"}`} />
  );
}
