import { useState } from "react";
import { CalendarClock, CheckCircle2, Play, Star } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import { Spinner } from "../components/Spinner";
import StarRating from "../components/StarRating";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function SessionsPage() {
  const { data, loading, reload } = useApi("/api/sessions");
  const { user } = useAuth();
  const toast = useToast();

  const [evalModal, setEvalModal] = useState(null);
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");
  const [busy, setBusy] = useState(false);

  const sessions = data?.sessions || [];

  const changerEtat = async (sessionId, action) => {
    try {
      await api.post(`/api/sessions/${sessionId}/${action}`);
      toast.success(action === "demarrer" ? "Session démarrée." : "Session terminée.");
      await reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const envoyerEvaluation = async (e) => {
    e.preventDefault();
    if (!evalModal) return;
    setBusy(true);
    try {
      const res = await api.post(`/api/sessions/${evalModal.id}/evaluer`, {
        note,
        commentaire,
      });
      toast.success(
        `Évaluation enregistrée. Nouvelle moyenne du mentor : ${res.note_moyenne_mentor}/5.`
      );
      setEvalModal(null);
      setCommentaire("");
      setNote(5);
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {loading ? (
        <Spinner label="Chargement des sessions..." />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="Aucune session planifiée"
          description="Les sessions planifiées par les mentors apparaîtront ici."
        />
      ) : (
        <div className="grid gap-4">
          {sessions.map((s) => {
            const estMentor = user?.role === "MENTOR" && s.mentor_id === user.id;
            const estApprenant = s.apprenant_id === user?.id;
            return (
              <Card key={s.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {s.competence_nom} — Session #{s.numero}
                      </h3>
                      <Badge status={s.etat} />
                      <Badge status="NEUTRE">{s.type === "EN_LIGNE" ? "En ligne" : "Présentiel"}</Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {formatDate(s.date_heure)} · {s.duree_min} min · Mentor :{" "}
                      <span className="font-medium text-slate-700">{s.mentor_nom}</span> · Apprenant :{" "}
                      <span className="font-medium text-slate-700">{s.apprenant_nom}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {estMentor && s.etat === "PLANIFIEE" && (
                      <Button size="sm" onClick={() => changerEtat(s.id, "demarrer")}>
                        <Play className="h-3.5 w-3.5" />
                        Démarrer
                      </Button>
                    )}
                    {estMentor && s.etat === "EN_COURS" && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => changerEtat(s.id, "terminer")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Terminer
                      </Button>
                    )}
                    {estApprenant && s.etat === "TERMINEE" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEvalModal(s);
                          setNote(5);
                          setCommentaire("");
                        }}
                      >
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        Évaluer
                      </Button>
                    )}
                  </div>
                </div>

                {s.evaluations?.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Évaluations ({s.evaluations.length})
                    </p>
                    {s.evaluations.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <StarRating value={ev.note} readOnly size="sm" />
                          <span className="text-xs font-semibold text-slate-700">
                            {ev.note}/5
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{ev.commentaire || "Aucun commentaire"}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(evalModal)}
        onClose={() => setEvalModal(null)}
        title={`Évaluer la session : ${evalModal?.competence_nom || ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEvalModal(null)}>
              Annuler
            </Button>
            <Button loading={busy} onClick={envoyerEvaluation}>
              Envoyer l&apos;évaluation
            </Button>
          </>
        }
      >
        <form onSubmit={envoyerEvaluation} className="space-y-4">
          <FormField label="Note (1 à 5)" required>
            <div className="flex items-center gap-3">
              <StarRating value={note} onChange={setNote} size="lg" />
              <span className="text-sm font-semibold text-slate-700">{note} / 5</span>
            </div>
          </FormField>
          <FormField label="Commentaire" id="eval_commentaire">
            <textarea
              id="eval_commentaire"
              rows={3}
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              placeholder="Partagez votre retour sur cette session..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
