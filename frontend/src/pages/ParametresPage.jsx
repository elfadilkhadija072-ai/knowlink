import { Award, Mail, Shield, Target, User } from "lucide-react";
import { Avatar } from "../components/Avatar";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  ETUDIANT: "Étudiant",
  MENTOR: "Mentor",
  ADMIN: "Administrateur",
};

export default function ParametresPage() {
  const { user } = useAuth();

  if (!user) return null;

  const infoRows = [
    { label: "Nom complet", value: user.nom, icon: User },
    { label: "Adresse email", value: user.email, icon: Mail },
    { label: "Rôle", value: ROLE_LABELS[user.role] || user.role, icon: Shield },
    { label: "Filière", value: user.filiere || "Non renseignée", icon: Award },
    { label: "Niveau d'étude", value: user.niveau || "Non renseigné", icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">OUTILS</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Paramètres du profil
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Informations de votre compte en lecture seule.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-card border border-surface-border bg-white p-6 shadow-card">
          <div className="flex items-center gap-4 border-b border-surface-border pb-5">
            <Avatar nom={user.nom} size="lg" />
            <div>
              <h2 className="text-lg font-bold text-ink">{user.nom}</h2>
              <p className="text-xs font-medium text-ink-muted">
                {ROLE_LABELS[user.role] || user.role}
                {user.filiere ? ` · ${user.filiere}` : ""}
                {user.niveau ? ` · ${user.niveau}` : ""}
              </p>
            </div>
          </div>

          <dl className="mt-5 divide-y divide-surface-border">
            {infoRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <dt className="flex items-center gap-2.5 text-xs font-semibold text-ink-muted">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
                      <Icon className="h-4 w-4" />
                    </span>
                    {row.label}
                  </dt>
                  <dd className="text-sm font-semibold text-ink">{row.value}</dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className="rounded-card border border-surface-border bg-white p-6 shadow-card">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-pastel-lavender text-primary-500">
              <Target className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-ink">Objectifs académiques</h3>
          </div>

          {user.objectifs && user.objectifs.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {user.objectifs.map((obj, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-[#FAFAFC] px-3.5 py-2.5 text-xs font-medium text-ink"
                >
                  {obj}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-ink-muted">
              Aucun objectif renseigné pour ce profil.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
