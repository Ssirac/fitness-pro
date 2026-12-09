interface Props { value: number; size?: number; stroke?: number; label?: string; }
export default function ProgressRing({ value, size = 110, stroke = 9, label }: Props) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.min(100, Math.max(0, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? "İrəliləyiş"} ${v}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9333EA" /><stop offset="1" stopColor="#C084FC" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#rg)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <div className="absolute text-center"><div className="text-2xl font-extrabold leading-none">{v}%</div>{label && <div className="mt-1 text-[10px] uppercase tracking-wider text-mut">{label}</div>}</div>
    </div>
  );
}
