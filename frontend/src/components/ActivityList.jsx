import { Bell, CheckCircle2, Sparkles } from "lucide-react";

function formatRelativeDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ActivityList({ items = [] }) {
  return (
    <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="eyebrow">ACTIVITÉ RÉCENTE</p>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          Aucune activité récente pour le moment.
        </p>
      ) : (
        <ul className="mt-4 space-y-3.5">
          {items.slice(0, 5).map((item, idx) => {
            const isValidation = item.type === "validation";
            const Icon = isValidation
              ? CheckCircle2
              : item.type === "match"
              ? Sparkles
              : Bell;
            const tone = isValidation
              ? "bg-pastel-mint text-[#15803D]"
              : "bg-pastel-lavender text-primary-500";
            return (
              <li key={item.id ?? idx} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-snug text-ink">
                    {item.message || item.titre}
                  </p>
                  {item.date && (
                    <p className="mt-0.5 text-[11px] text-ink-subtle">
                      {formatRelativeDate(item.date)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
