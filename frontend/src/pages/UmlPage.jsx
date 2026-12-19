import { useState } from "react";
import { Search } from "lucide-react";
import Badge from "../components/Badge";
import Card from "../components/Card";
import { Spinner } from "../components/Spinner";
import Table from "../components/Table";
import { useApi } from "../hooks/useApi";

const GROUP_STYLES = {
  Acteurs: "border-t-4 border-t-blue-600",
  "Entités métier": "border-t-4 border-t-violet-600",
  Support: "border-t-4 border-t-emerald-600",
  Moteurs: "border-t-4 border-t-amber-500",
};

const REL_COLORS = {
  heritage: "bg-blue-50 text-blue-700 border-blue-200",
  composition: "bg-violet-50 text-violet-700 border-violet-200",
  association: "bg-emerald-50 text-emerald-700 border-emerald-200",
  dependance: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function UmlPage() {
  const { data, loading } = useApi("/api/uml");
  const [search, setSearch] = useState("");

  if (loading) return <Spinner label="Introspection des classes Python..." />;

  const classes = data?.classes || [];
  const relations = data?.relations || [];

  const q = search.trim().toLowerCase();
  const filtered = q
    ? classes.filter(
        (c) =>
          c.nom.toLowerCase().includes(q) ||
          c.groupe.toLowerCase().includes(q) ||
          c.doc.toLowerCase().includes(q)
      )
    : classes;

  const relColumns = [
    { key: "source", label: "Source", render: (r) => <span className="font-mono text-xs font-semibold">{r.source}</span> },
    { key: "cible", label: "Cible", render: (r) => <span className="font-mono text-xs font-semibold">{r.cible}</span> },
    {
      key: "type",
      label: "Type",
      render: (r) => (
        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${REL_COLORS[r.type] || ""}`}>
          {r.type}
        </span>
      ),
    },
    { key: "cardinalite", label: "Cardinalité", render: (r) => <span className="font-mono text-xs">{r.cardinalite || "—"}</span> },
    { key: "label", label: "Rôle / Libellé" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          Données générées par <strong>introspection Python réelle</strong> depuis{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">GET /api/uml</code>.
        </p>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une classe..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {/* Cartes des classes */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((cls) => (
          <Card
            key={cls.nom}
            className={`space-y-3 ${GROUP_STYLES[cls.groupe] || "border-t-4 border-t-slate-400"}`}
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {cls.groupe}
                </p>
                <h3 className={`text-base font-bold text-slate-900 ${cls.abstraite ? "italic" : ""}`}>
                  {cls.nom}
                </h3>
                {cls.parent && (
                  <p className="text-xs text-slate-500">
                    extends <span className="font-mono">{cls.parent}</span>
                  </p>
                )}
              </div>
              {cls.abstraite && <Badge status="EN_ATTENTE">abstraite</Badge>}
            </div>

            {cls.doc && <p className="text-xs text-slate-500">{cls.doc}</p>}

            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Attributs
              </p>
              <ul className="space-y-0.5 font-mono text-xs text-slate-700">
                {cls.attributs.length === 0 ? (
                  <li className="text-slate-400">—</li>
                ) : (
                  cls.attributs.map((a) => (
                    <li key={a.nom}>
                      <span className="mr-1 font-bold text-[#1E3A8A]">{a.visibilite}</span>
                      {a.nom}
                      {a.type === "property" && (
                        <span className="ml-1 text-[10px] text-violet-600">@property</span>
                      )}
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-2">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Méthodes
              </p>
              <ul className="space-y-0.5 font-mono text-xs text-slate-700">
                {cls.methodes.length === 0 ? (
                  <li className="text-slate-400">—</li>
                ) : (
                  cls.methodes.map((m) => (
                    <li key={m.nom} className={m.abstraite ? "italic text-amber-800" : ""}>
                      <span className="mr-1 font-bold text-[#1E3A8A]">{m.visibilite}</span>
                      {m.nom}()
                      {m.abstraite && (
                        <span className="ml-1 text-[10px] text-amber-600">abstraite</span>
                      )}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      {/* Tableau des relations */}
      <Card padding={false}>
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Relations UML ({relations.length})
          </h3>
        </div>
        <Table columns={relColumns} rows={relations} keyField="label" />
      </Card>
    </div>
  );
}
