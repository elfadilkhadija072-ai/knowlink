import { ArrowRight, Clock } from "lucide-react";
import { Avatar } from "./Avatar";

const ETAT_BADGES = {
  PLANIFIEE: {
    label: "Confirmée",
    className: "bg-pastel-mint text-[#15803D]",
  },
  EN_COURS: {
    label: "En cours",
    className: "bg-pastel-lavender text-primary-600",
  },
  TERMINEE: {
    label: "Terminée",
    className: "bg-[#F3F4F6] text-ink-muted",
  },
  ANNULEE: {
    label: "Annulée",
    className: "bg-[#FEE2E2] text-[#B91C1C]",
  },
};

function formatDateParts(dateStr) {
  const d = dateStr ? new Date(dateStr) : null;
  if (!d || Number.isNaN(d.getTime())) {
    return { day: "--", month: "---", time: "--:--" };
  }
  const day = String(d.getDate()).padStart(2, "0");
  const month = d
    .toLocaleDateString("fr-FR", { month: "short" })
    .replace(".", "")
    .toUpperCase();
  const time = d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { day, month, time };
}

function formatPlage(dateStr, dureeMin = 60) {
  const start = dateStr ? new Date(dateStr) : null;
  if (!start || Number.isNaN(start.getTime())) return "Horaire à définir";
  const end = new Date(start.getTime() + dureeMin * 60000);
  const fmt = (dt) =>
    dt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function SessionRow({ session, role = "ETUDIANT", onClick }) {
  const { day, month } = formatDateParts(session.date_heure);
  const badge = ETAT_BADGES[session.etat] || {
    label: session.etat || "Planifiée",
    className: "bg-pastel-lavender text-primary-600",
  };
  const interlocuteur =
    role === "MENTOR" ? session.apprenant_nom : session.mentor_nom;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-card border border-surface-border bg-white p-4 text-left shadow-card transition hover:border-primary-200/80"
    >
      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <span className="text-lg font-bold leading-none">{day}</span>
        <span className="mt-1 text-[10px] font-semibold tracking-wider">
          {month}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-bold text-ink">
          {session.competence_nom || "Session de mentorat"}
        </h4>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          {interlocuteur && (
            <span className="inline-flex items-center gap-1.5">
              <Avatar nom={interlocuteur} size="xs" />
              <span className="font-medium text-ink">{interlocuteur}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-ink-subtle" />
            {formatPlage(session.date_heure, session.duree_min)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`hidden rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${badge.className}`}
        >
          {badge.label}
        </span>
        <ArrowRight className="h-4 w-4 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-primary-500" />
      </div>
    </button>
  );
}
