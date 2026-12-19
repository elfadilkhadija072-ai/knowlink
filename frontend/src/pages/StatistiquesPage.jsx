import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "../components/Card";
import { Spinner } from "../components/Spinner";
import { useApi } from "../hooks/useApi";

const COLORS = ["#1E3A8A", "#7C3AED", "#D97706", "#059669", "#2563EB", "#64748B"];

export default function StatistiquesPage() {
  const { data, loading } = useApi("/api/statistiques");

  if (loading) return <Spinner label="Calcul des statistiques Pandas..." />;

  const mentors = data?.mentors || [];
  const categories = data?.competences_par_categorie || [];
  const statuts = data?.transmissions_par_statut || [];

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        Indicateurs agrégés côté serveur avec <strong>Pandas</strong> via{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">GET /api/statistiques</code>.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Notes moyennes des mentors
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mentors} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="nom" tick={{ fontSize: 12, fill: "#475569" }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: "#475569" }} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="note_moyenne"
                  name="Note moyenne (/5)"
                  fill="#1E3A8A"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="nb_competences_validees"
                  name="Compétences validées"
                  fill="#7C3AED"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Compétences par catégorie
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categories}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="categorie" tick={{ fontSize: 11 }} width={100} />
                <Tooltip />
                <Bar dataKey="nombre" name="Compétences" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Statuts des transmissions
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statuts}
                  dataKey="nombre"
                  nameKey="statut"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {statuts.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
