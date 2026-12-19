import { useState } from "react";
import { CalendarPlus, Check, Users } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import { Spinner } from "../components/Spinner";
import Table from "../components/Table";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

const FILTRES = ["TOUS", "EN_ATTENTE", "ACCEPTEE", "EN_COURS", "TERMINEE"];

export default function TransmissionsPage() {
  const { data, loading, reload } = useApi("/api/transmissions");
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [filtre, setFiltre] = useState("TOUS");
  const [confirmAccept, setConfirmAccept] = useState(null);
  const [planModal, setPlanModal] = useState(null);
  const [dateHeure, setDateHeure] = useState("2026-12-28T14:00");
  const [dureeMin, setDureeMin] = useState(60);
  const [typeSession, setTypeSession] = useState("EN_LIGNE");
  const [busy, setBusy] = useState(false);

  const transmissions = data?.transmissions || [];
  const filtered =
    filtre === "TOUS"
      ? transmissions
      : transmissions.filter((t) => t.statut === filtre);

  const isMentor = user?.role === "MENTOR";

  const accepter = async () => {
    if (!confirmAccept) return;
    setBusy(true);
    try {
      await api.post(`/api/transmissions/${confirmAccept.id}/accepter`);
      toast.success("Demande de mentorat acceptée.");
      setConfirmAccept(null);
      await reload();
      refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const planifier = async (e) => {
    e.preventDefault();
    if (!planModal) return;
    setBusy(true);
    try {
      await api.post(`/api/transmissions/${planModal.id}/sessions`, {
        date_heure: `${dateHeure}:00`,
        duree_min: Number(dureeMin),
        type: typeSession,
      });
      toast.success("Session planifiée avec succès.");
      setPlanModal(null);
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: "id", label: "#" },
    {
      key: "competence",
      label: "Compétence",
      render: (t) => (
        <div>
          <p className="font-medium text-slate-900">{t.competence.nom}</p>
          <p className="text-xs text-slate-400">{t.competence.categorie}</p>
        </div>
      ),
    },
    { key: "apprenant_nom", label: "Apprenant" },
    { key: "mentor_nom", label: "Mentor" },
    {
      key: "statut",
      label: "Statut",
      render: (t) => <Badge status={t.statut} />,
    },
    {
      key: "sessions",
      label: "Sessions",
      render: (t) => <span className="tabular-nums">{t.sessions.length}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      className: "text-right",
      cellClassName: "text-right",
      render: (t) => {
        if (!isMentor || t.mentor_id !== user.id) {
          return <span className="text-xs text-slate-400">Suivi</span>;
        }
        return (
          <div className="inline-flex items-center gap-2">
            {t.statut === "EN_ATTENTE" && (
              <Button size="sm" onClick={() => setConfirmAccept(t)}>
                <Check className="h-3.5 w-3.5" />
                Accepter
              </Button>
            )}
            {(t.statut === "ACCEPTEE" || t.statut === "EN_COURS") && (
              <Button size="sm" variant="secondary" onClick={() => setPlanModal(t)}>
                <CalendarPlus className="h-3.5 w-3.5" />
                Planifier une session
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {FILTRES.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltre(f)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filtre === f
                ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f === "TOUS" ? "Tous" : f.replace("_", " ")}
          </button>
        ))}
      </div>

      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des transmissions..." />
        ) : (
          <Table
            columns={columns}
            rows={filtered}
            emptyState={
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="Aucune transmission"
                  description="Aucune demande ne correspond au filtre sélectionné."
                />
              </div>
            }
          />
        )}
      </Card>

      {/* Modal confirmation Acceptation */}
      <Modal
        open={Boolean(confirmAccept)}
        onClose={() => setConfirmAccept(null)}
        title="Accepter la demande de mentorat"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAccept(null)}>
              Annuler
            </Button>
            <Button loading={busy} onClick={accepter}>
              Accepter
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Confirmez-vous l&apos;acceptation de la demande de{" "}
          <strong>{confirmAccept?.apprenant_nom}</strong> pour la compétence{" "}
          <strong>{confirmAccept?.competence?.nom}</strong> ?
        </p>
      </Modal>

      {/* Modal Planifier session */}
      <Modal
        open={Boolean(planModal)}
        onClose={() => setPlanModal(null)}
        title="Planifier une session de mentorat"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPlanModal(null)}>
              Annuler
            </Button>
            <Button loading={busy} onClick={planifier}>
              Planifier la session
            </Button>
          </>
        }
      >
        <form onSubmit={planifier} className="space-y-4">
          <FormField label="Date et heure" id="date_heure" required>
            <input
              id="date_heure"
              type="datetime-local"
              value={dateHeure}
              onChange={(e) => setDateHeure(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Durée (minutes)" id="duree_min" required>
              <input
                id="duree_min"
                type="number"
                min={15}
                step={15}
                value={dureeMin}
                onChange={(e) => setDureeMin(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </FormField>
            <FormField label="Modalité" id="type_session" required>
              <select
                id="type_session"
                value={typeSession}
                onChange={(e) => setTypeSession(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="EN_LIGNE">En ligne</option>
                <option value="PRESENTIEL">Présentiel</option>
              </select>
            </FormField>
          </div>
        </form>
      </Modal>
    </div>
  );
}
