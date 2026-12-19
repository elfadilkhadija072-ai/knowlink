import { useState } from "react";
import { Award, Send, Sparkles, TrendingUp } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import ProgressBar from "../components/ProgressBar";
import { Spinner } from "../components/Spinner";
import StarRating from "../components/StarRating";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

function initials(nom = "") {
  return nom
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export default function RecommandationsPage() {
  const [strategie, setStrategie] = useState("competences");
  const { data, loading } = useApi(`/api/recommandations?strategie=${strategie}`);
  const { data: compData } = useApi("/api/competences");
  const { refreshUser } = useAuth();
  const toast = useToast();

  const [selectedMentor, setSelectedMentor] = useState(null);
  const [competenceId, setCompetenceId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const recommandations = data?.recommandations || [];
  const competences = compData?.competences || [];
  const maxScore = Math.max(...recommandations.map((r) => r.score), 1);

  const openModal = (mentor) => {
    setSelectedMentor(mentor);
    const defaultComp = mentor.competences_validees?.[0]?.competence?.id || competences[0]?.id || "";
    setCompetenceId(String(defaultComp));
  };

  const handleDemande = async (e) => {
    e.preventDefault();
    if (!selectedMentor || !competenceId) return;
    setSubmitting(true);
    try {
      await api.post("/api/transmissions", {
        mentor_id: selectedMentor.id,
        competence_id: Number(competenceId),
      });
      toast.success(
        `Votre demande a été envoyée à ${selectedMentor.nom}.`,
        "Demande envoyée"
      );
      setSelectedMentor(null);
      refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Choisissez la stratégie du moteur de recommandation (patron Strategy).
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setStrategie("competences")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              strategie === "competences"
                ? "bg-[#1E3A8A] text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Award className="h-4 w-4" />
            Par compétences
          </button>
          <button
            type="button"
            onClick={() => setStrategie("reputation")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              strategie === "reputation"
                ? "bg-[#1E3A8A] text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Par réputation
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner label="Calcul des recommandations..." />
      ) : recommandations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Aucun mentor recommandé pour cette stratégie"
          description="Ajoutez des objectifs ou des étapes de parcours pour affiner les recommandations."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {recommandations.map(({ mentor, score }, index) => (
            <Card key={mentor.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-800">
                      {initials(mentor.nom)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{mentor.nom}</h3>
                        <Badge status="MENTOR" />
                      </div>
                      <p className="text-xs text-slate-500">
                        {mentor.niveau} · {mentor.filiere}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    #{index + 1}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <StarRating value={mentor.note_moyenne} readOnly size="sm" />
                  <span className="text-xs font-medium text-slate-600">
                    {Number(mentor.note_moyenne).toFixed(1)} / 5 ({mentor.nb_evaluations} avis)
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(mentor.competences_validees || []).map((cm) => (
                    <span
                      key={cm.id}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                    >
                      {cm.competence.nom} · {cm.niveau}
                    </span>
                  ))}
                </div>

                <ProgressBar
                  value={(score / maxScore) * 100}
                  label={`Score de compatibilité (${score.toFixed(2)})`}
                  colorClass={strategie === "competences" ? "bg-[#1E3A8A]" : "bg-violet-600"}
                  showPercent={false}
                />
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-3">
                <Button size="sm" onClick={() => openModal(mentor)}>
                  <Send className="h-3.5 w-3.5" />
                  Demander un mentorat
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedMentor)}
        onClose={() => setSelectedMentor(null)}
        title={`Envoyer la demande à ${selectedMentor?.nom || ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedMentor(null)}>
              Annuler
            </Button>
            <Button loading={submitting} onClick={handleDemande}>
              Envoyer la demande
            </Button>
          </>
        }
      >
        <form onSubmit={handleDemande} className="space-y-4">
          <p className="text-sm text-slate-600">
            Sélectionnez la compétence sur laquelle vous souhaitez être accompagné.
          </p>
          <FormField label="Compétence souhaitée" id="comp_select" required>
            <select
              id="comp_select"
              value={competenceId}
              onChange={(e) => setCompetenceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {competences.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom} ({c.categorie})
                </option>
              ))}
            </select>
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
