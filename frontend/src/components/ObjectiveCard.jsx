import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./Button";

export function ObjectiveCard({ parcours, onValiderEtape, validatingOrdre }) {
  if (!parcours) {
    return (
      <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
        <p className="eyebrow">MON OBJECTIF</p>
        <h3 className="mt-2 text-base font-bold text-ink">
          Aucun parcours actif
        </h3>
        <p className="mt-1 text-xs text-ink-muted">
          Créez un parcours pour suivre votre progression étape par étape.
        </p>
        <Link
          to="/parcours"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-500 hover:text-primary-600"
        >
          Ouvrir mon parcours
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const pct = Math.round(parcours.progression ?? 0);
  const etapes = parcours.etapes || [];
  const firstPendingIndex = etapes.findIndex((e) => !e.validee);

  return (
    <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">MON OBJECTIF</p>
        <span className="text-xs font-bold text-primary-600">{pct}% complété</span>
      </div>

      <h3 className="mt-2 text-base font-bold text-ink">{parcours.titre}</h3>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-primary-50">
        <div
          className="h-full rounded-full bg-primary-500 transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>

      {etapes.length > 0 && (
        <ol className="mt-5 space-y-3">
          {etapes.slice(0, 4).map((etape, idx) => {
            const isValidee = Boolean(etape.validee);
            const isCurrent = !isValidee && idx === firstPendingIndex;
            return (
              <li key={etape.ordre ?? idx} className="flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    isValidee
                      ? "bg-pastel-mint text-[#15803D]"
                      : isCurrent
                      ? "bg-primary-500 text-white"
                      : "bg-[#F3F4F6] text-ink-subtle"
                  }`}
                >
                  {isValidee ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    etape.ordre ?? idx + 1
                  )}
                </span>

                <span
                  className={`min-w-0 flex-1 truncate text-xs font-medium ${
                    isValidee
                      ? "text-ink-muted line-through"
                      : isCurrent
                      ? "font-semibold text-ink"
                      : "text-ink-subtle"
                  }`}
                >
                  {etape.titre || etape.competence?.nom || `Étape ${idx + 1}`}
                </span>

                {isCurrent && onValiderEtape && (
                  <Button
                    variant="outline"
                    size="sm"
                    loading={validatingOrdre === etape.ordre}
                    onClick={() => onValiderEtape(parcours.id, etape.ordre)}
                    className="!px-2.5 !py-1 !text-[11px]"
                  >
                    Valider
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <Link
        to="/parcours"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-500 transition hover:text-primary-600"
      >
        Ouvrir mon parcours
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
