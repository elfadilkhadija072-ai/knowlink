import { useState } from "react";
import { Award, CheckCircle2, ShieldAlert } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import { Spinner } from "../components/Spinner";
import Table from "../components/Table";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

export default function AdminPage() {
  const { data: compData, loading, reload: reloadComps } = useApi(
    "/api/admin/competences-a-valider"
  );
  const { data: actionsData, reload: reloadActions } = useApi("/api/admin/actions");
  const toast = useToast();

  const [confirmCm, setConfirmCm] = useState(null);
  const [contenu, setContenu] = useState("");
  const [busy, setBusy] = useState(false);

  const aValider = compData?.competences || [];
  const actions = actionsData?.actions || [];

  const valider = async () => {
    if (!confirmCm) return;
    setBusy(true);
    try {
      await api.post(`/api/admin/competences/${confirmCm.id}/valider`);
      toast.success(
        `Compétence '${confirmCm.competence.nom}' validée pour ${confirmCm.etudiant_nom}.`
      );
      setConfirmCm(null);
      await Promise.all([reloadComps(), reloadActions()]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const moderer = async (e) => {
    e.preventDefault();
    if (!contenu.trim()) return;
    setBusy(true);
    try {
      await api.post("/api/admin/moderer", { contenu: contenu.trim() });
      toast.success("Action de modération enregistrée.");
      setContenu("");
      await reloadActions();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: "etudiant_nom", label: "Étudiant" },
    {
      key: "competence",
      label: "Compétence",
      render: (cm) => (
        <div>
          <p className="font-medium text-slate-900">{cm.competence.nom}</p>
          <p className="text-xs text-slate-400">{cm.competence.categorie}</p>
        </div>
      ),
    },
    {
      key: "niveau",
      label: "Niveau",
      render: (cm) => <Badge status="NEUTRE">{cm.niveau}</Badge>,
    },
    {
      key: "actions",
      label: "Action",
      className: "text-right",
      cellClassName: "text-right",
      render: (cm) => (
        <Button size="sm" variant="success" onClick={() => setConfirmCm(cm)}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          Valider la compétence
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Table des compétences à valider */}
        <Card padding={false} className="lg:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              Compétences en attente de validation
            </h3>
            <p className="text-xs text-slate-500">
              {aValider.length} demande{aValider.length > 1 ? "s" : ""} à examiner
            </p>
          </div>
          {loading ? (
            <Spinner />
          ) : (
            <Table
              columns={columns}
              rows={aValider}
              emptyState={
                <div className="p-6">
                  <EmptyState
                    icon={Award}
                    title="Aucune compétence en attente"
                    description="Toutes les compétences déclarées ont été traitées."
                  />
                </div>
              }
            />
          )}
        </Card>

        {/* Modération */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Modérer un contenu
            </h3>
          </div>
          <form onSubmit={moderer} className="space-y-4">
            <FormField label="Description ou contenu signalé" id="mod_contenu" required>
              <textarea
                id="mod_contenu"
                rows={4}
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Ex. Commentaire inapproprié sur la session #2..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </FormField>
            <Button type="submit" variant="primary" loading={busy} className="w-full">
              Enregistrer la modération
            </Button>
          </form>
        </Card>
      </div>

      {/* Journal des actions */}
      <Card>
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          Journal des actions administrateur ({actions.length})
        </h3>
        {actions.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune action enregistrée.</p>
        ) : (
          <ul className="space-y-2">
            {actions.slice().reverse().map((act, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
              >
                {act}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={Boolean(confirmCm)}
        onClose={() => setConfirmCm(null)}
        title="Valider la compétence"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCm(null)}>
              Annuler
            </Button>
            <Button variant="success" loading={busy} onClick={valider}>
              Valider la compétence
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Confirmez-vous la validation de la compétence{" "}
          <strong>{confirmCm?.competence?.nom}</strong> ({confirmCm?.niveau}) pour{" "}
          <strong>{confirmCm?.etudiant_nom}</strong> ? L&apos;étudiant recevra une
          notification immédiatement.
        </p>
      </Modal>
    </div>
  );
}
