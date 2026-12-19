const TONE_MAP = {
  lavender: "bg-pastel-lavender text-primary-500",
  indigo: "bg-pastel-lavender text-primary-500",
  peach: "bg-pastel-peach text-[#D97736]",
  amber: "bg-pastel-peach text-[#D97736]",
  mint: "bg-pastel-mint text-[#16A34A]",
  emerald: "bg-pastel-mint text-[#16A34A]",
  sky: "bg-pastel-sky text-[#0284C7]",
  blue: "bg-pastel-sky text-[#0284C7]",
};

export function StatCard({
  label,
  value,
  sublabel,
  badge,
  icon: Icon,
  tone = "lavender",
}) {
  const iconStyle = TONE_MAP[tone] || TONE_MAP.lavender;
  return (
    <div className="rounded-card border border-surface-border bg-white p-5 shadow-card transition hover:border-primary-200/80">
      <div className="flex items-start justify-between gap-2">
        {Icon && (
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyle}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
        )}
        {badge && (
          <span className="inline-flex items-center rounded-full bg-pastel-mint px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-4 text-xs font-medium text-ink-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-ink">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-ink-subtle">{sublabel}</p>}
    </div>
  );
}

export default StatCard;
