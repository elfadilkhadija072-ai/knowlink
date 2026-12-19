export default function ProgressBar({ value = 0, label, colorClass = "bg-[#1E3A8A]", showPercent = true }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="space-y-1.5">
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span>{label || ""}</span>
          {showPercent && <span className="tabular-nums">{pct.toFixed(0)}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
