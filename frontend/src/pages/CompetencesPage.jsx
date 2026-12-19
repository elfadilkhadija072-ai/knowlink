import { useState } from "react";
import { Award, Plus } from "lucide-react";
import { api } from "../api/client";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";
import { Spinner } from "../components/Spinner";
import Table from "../components/Table";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

const NIVEAUX = ["DEBUTANT", "INTERMEDIAIRE", "AVANCE", "EXPERT"];

export default function CompetencesPage() {
  const { data, loading, reload } = useApi("/api/mes-competences");
  const { data: catData } = useApi("/api/competences");
  const toast = useToast();

  const [competenceId, setCompetenceId] = useState("");
  const [niveau, setNiveau] = useState("INTERMEDIAIRE");
  const [busy, setBusy] = useState(false);

  const mesComps = data?.competences_maitrisees || [];
  const catalogue = catData?.competences || [];
  const dejaIds = new Set(mesComps.map((cm) => cm.competence.id));
  const disponibles = catalogue.filter((c) => !dejaIds.has(c.id));

  const handleAdd = async (e) => {
    e.preventDefault();
    const id = competenceId || (disponibles[0]?.id ? String(disponibles[0].id) : "");
    if (!id) return;
    setBusy(true);
    try {
      await api.post("/api/mes-competences", {
        competence_id: Number(id),
        niveau,
      });
      toast.success("Compétence déclarée (en attente de validation admin).");
      setCompetenceId("");
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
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
      key: "statut",
      label: "Statut",
      render: (cm) =>
        cm.validee ? (
          <Badge status="VALIDEE">Validée</Badge>
        ) : (
          <Badge status="EN_ATTENTE">En attente</Badge>
        ),
    },
    {
      key: "date_obtention",
      label: "Date d'obtention",
      render: (cm) => cm.date_obtention || "—",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Formulaire de déclaration */}
      <Card>
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          Déclarer une compétence maîtrisée
        </h3>
        {disponibles.length === 0 ? (
          <p className="text-sm text-slate-500">
            Vous avez déjà déclaré toutes les compétences du catalogue.
          </p>
        ) : (
          <form onSubmit={handleAdd} className="grid items-end gap-4 sm:grid-cols-3">
            <FormField label="Compétence" id="add_comp">
              <select
                id="add_comp"
                value={competenceId || String(disponibles[0]?.id || "")}
                onChange={(e) => setCompetenceId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {disponibles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom} ({c.categorie})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Niveau estimé" id="add_niveau">
              <select
                id="add_niveau"
                value={niveau}
                onChange={(e) => setNiveau(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {NIVEAUX.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </FormField>
            <Button type="submit" loading={busy}>
              <Plus className="h-4 w-4" />
              Ajouter
            </Button>
          </form>
        )}
      </Card>

      {/* Tableau des compétences */}
      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des compétences..." />
        ) : (
          <Table
            columns={columns}
            rows={mesComps}
            emptyState={
              <div className="p-6">
                <EmptyState
                  icon={Award}
                  title="Aucune compétence déclarée"
                  description="Ajoutez vos compétences ci-dessus pour les faire valider."
                />
              </div>
            }
          />
        )}
      </Card>
    </div>
  );
}
