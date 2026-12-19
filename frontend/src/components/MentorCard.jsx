import { Star } from "lucide-react";
import { Avatar } from "./Avatar";
import { Button } from "./Button";

export function MentorCard({ recommandation, onVoirProfil, onDemander }) {
  const mentor = recommandation.mentor || recommandation;
  const scorePct =
    typeof recommandation.score === "number"
      ? Math.round(
          recommandation.score <= 1 ? recommandation.score * 100 : recommandation.score
        )
      : null;

  const noteMoyenne = mentor.note_moyenne ?? 0;
  const nbEvaluations = mentor.nb_evaluations ?? 0;
  const competences = (mentor.competences_validees || [])
    .map((cm) => cm.competence?.nom)
    .filter(Boolean);
  const description =
    recommandation.justification ||
    (competences.length > 0
      ? `Spécialisé en ${competences.slice(0, 3).join(", ")}.`
      : `Mentor disponible en ${mentor.filiere || "informatique"}.`);

  return (
    <div className="flex flex-col rounded-card border border-surface-border bg-white p-5 shadow-card transition hover:border-primary-200/80">
      <div className="flex items-start justify-between gap-3">
        <Avatar nom={mentor.nom} size="lg" />
        {scorePct !== null && (
          <span className="inline-flex items-center rounded-full bg-pastel-lavender px-2.5 py-1 text-[11px] font-semibold text-primary-600">
            {scorePct}% match
          </span>
        )}
      </div>

      <div className="mt-4">
        <h3 className="text-[15px] font-bold text-ink">{mentor.nom}</h3>
        <p className="text-xs font-medium text-ink-muted">
          {mentor.filiere || "Filière non renseignée"}
          {mentor.niveau ? ` · ${mentor.niveau}` : ""}
        </p>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-xs">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        <span className="font-semibold text-ink">
          {noteMoyenne > 0 ? noteMoyenne.toFixed(1) : "Nouveau"}
        </span>
        {nbEvaluations > 0 && (
          <span className="text-ink-subtle">({nbEvaluations} avis)</span>
        )}
      </div>

      <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-muted">
        {description}
      </p>

      <div className="mt-4 flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onVoirProfil?.(mentor, recommandation)}
        >
          Voir le profil
        </Button>
        <Button
          variant="primary"
          size="sm"
          className="flex-1"
          onClick={() => onDemander?.(mentor)}
        >
          Demander
        </Button>
      </div>
    </div>
  );
}
