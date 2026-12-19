import Badge from "../components/Badge";
import Card from "../components/Card";
import { Spinner } from "../components/Spinner";
import Table from "../components/Table";
import { useApi } from "../hooks/useApi";

const METHOD_STYLE = {
  GET: "bg-emerald-50 text-emerald-700 border-emerald-200",
  POST: "bg-blue-50 text-blue-700 border-blue-200",
  PUT: "bg-amber-50 text-amber-700 border-amber-200",
  DELETE: "bg-red-50 text-red-700 border-red-200",
};

export default function RoutesPage() {
  const { data, loading } = useApi("/api/routes");
  const routes = data?.routes || [];

  const columns = [
    {
      key: "methodes",
      label: "Méthode(s)",
      render: (r) => (
        <div className="flex gap-1">
          {r.methodes.map((m) => (
            <span
              key={m}
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                METHOD_STYLE[m] || "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {m}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "url",
      label: "URL",
      render: (r) => <code className="text-xs font-semibold text-[#1E3A8A]">{r.url}</code>,
    },
    {
      key: "role_requis",
      label: "Rôle requis",
      render: (r) => <Badge status={r.role_requis} />,
    },
    {
      key: "cas_utilisation",
      label: "Cas d'utilisation",
    },
  ];

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        Inventaire dynamique extrait de <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">app.url_map</code> ({routes.length} routes).
      </p>

      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des routes Flask..." />
        ) : (
          <Table
            columns={columns}
            rows={routes.map((r, i) => ({ ...r, id: `${r.endpoint}-${i}` }))}
          />
        )}
      </Card>
    </div>
  );
}
