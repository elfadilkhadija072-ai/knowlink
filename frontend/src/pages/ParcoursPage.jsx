import { useState } from "react";
import { BookOpen, CheckCircle2, Circle, Plus } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import ProgressBar from "../components/ProgressBar";
import { Spinner } from "../components/Spinner";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

export default function ParcoursPage() {
  const { data, loading, reload } = useApi("/api/parcours");
  const { data: compData } = useApi("/api/competences");
  const toast = useToast();

  const [selectedId, setSelectedId] = useState(null);
  const [modalNouveau, setModalNouveau] = useState(false);
  const [modalEtape, setModalEtape] = useState(false);
  const [titre, setTitre] = useState("");
  const [compId, setCompId] = useState("");
  const [busy, setBusy] = useState(false);

  const parcoursList = data?.parcours || [];
  const competences = compData?.competences || [];
  const selected =
    parcoursList.find((p) => p.id === selectedId) || parcoursList[0] || null;

  const creerParcours = async (e) => {
    e.preventDefault();
    if (!titre.trim()) return;
    setBusy(true);
    try {
      const res = await api.post("/api/parcours", { titre: titre.trim() });
      toast.success("Nouveau parcours créé.");
      setTitre("");
      setModalNouveau(false);
      await reload();
      setSelectedId(res.parcours.id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const ajouterEtape = async (e) => {
    e.preventDefault();
    if (!selected || !compId) return;
    setBusy(true);
    try {
      await api.post(`/api/parcours/${selected.id}/etapes`, {
        competence_id: Number(compId),
      });
      toast.success("Étape ajoutée au parcours.");
      setModalEtape(false);
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const validerEtape = async (parcoursId, ordre) => {
    try {
      await api.post(`/api/parcours/${parcoursId}/etapes/${ordre}/valider`);
      toast.success(`Étape ${ordre} validée !`);
      await reload();
    } catch (err) {
      toast.error(err.message, "Prérequis manquant");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          Créez vos parcours et validez les étapes dans l&apos;ordre des prérequis.
        </p>
        <Button onClick={() => setModalNouveau(true)}>
          <Plus className="h-4 w-4" />
          Nouveau parcours
        </Button>
      </div>

      {loading ? (
        <Spinner label="Chargement des parcours..." />
      ) : parcoursList.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Aucun parcours d'apprentissage"
          description="Créez votre premier parcours pour structurer votre progression."
          action={
            <Button onClick={() => setModalNouveau(true)}>
              <Plus className="h-4 w-4" />
              Nouveau parcours
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Liste des parcours */}
          <div className="space-y-3">
            {parcoursList.map((p) => {
              const active = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    active
                      ? "border-[#1E3A8A] bg-blue-50/40 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{p.titre}</h3>
                    <Badge status={p.statut} />
                  </div>
                  <ProgressBar
                    value={p.progression}
                    label={`${p.etapes.length} étape(s)`}
                    colorClass={p.statut === "TERMINEE" ? "bg-emerald-600" : "bg-[#1E3A8A]"}
                  />
                </button>
              );
            })}
          </div>

          {/* Détail en timeline verticale */}
          {selected && (
            <Card className="lg:col-span-2">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{selected.titre}</h3>
                    <Badge status={selected.statut} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Progression actuelle : {selected.progression.toFixed(1)}%
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setCompId(String(competences[0]?.id || ""));
                    setModalEtape(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une étape
                </Button>
              </div>

              {selected.etapes.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Aucune étape dans ce parcours"
                  description="Ajoutez des compétences cibles pour suivre votre avancement."
                />
              ) : (
                <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
                  {selected.etapes.map((etape) => (
                    <li key={etape.ordre} className="relative">
                      <span
                        className={`absolute -left-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white ${
                          etape.validee ? "text-emerald-600" : "text-slate-300"
                        }`}
                      >
                        {etape.validee ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </span>
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Étape {etape.ordre} · {etape.competence_cible.categorie}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-slate-900">
                            {etape.competence_cible.nom}
                          </p>
                          {etape.competence_cible.prerequis?.length > 0 && (
                            <p className="mt-1 text-xs text-slate-500">
                              Prérequis :{" "}
                              {etape.competence_cible.prerequis.map((r) => r.nom).join(", ")}
                            </p>
                          )}
                        </div>
                        {etape.validee ? (
                          <Badge status="VALIDEE" />
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => validerEtape(selected.id, etape.ordre)}
                          >
                            Valider l&apos;étape
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
        </div>
      )}

      {/* Modal Nouveau parcours */}
      <Modal
        open={modalNouveau}
        onClose={() => setModalNouveau(false)}
        title="Nouveau parcours d'apprentissage"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalNouveau(false)}>
              Annuler
            </Button>
            <Button loading={busy} onClick={creerParcours}>
              Créer le parcours
            </Button>
          </>
        }
      >
        <form onSubmit={creerParcours}>
          <FormField label="Titre du parcours" id="titre_parcours" required>
            <input
              id="titre_parcours"
              type="text"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="Ex. Parcours Machine Learning S4"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
        </form>
      </Modal>

      {/* Modal Ajouter étape */}
      <Modal
        open={modalEtape}
        onClose={() => setModalEtape(false)}
        title="Ajouter une étape au parcours"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalEtape(false)}>
              Annuler
            </Button>
            <Button loading={busy} onClick={ajouterEtape}>
              Ajouter l&apos;étape
            </Button>
          </>
        }
      >
        <form onSubmit={ajouterEtape}>
          <FormField label="Compétence cible" id="etape_comp" required>
            <select
              id="etape_comp"
              value={compId}
              onChange={(e) => setCompId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
