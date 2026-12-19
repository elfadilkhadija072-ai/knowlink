import { ArrowRight, Lock, Mail, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { APP_NAME, APP_TAGLINE } from "../config";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const DEMO_ACCOUNTS = [
  { label: "Étudiant", email: "khadija.elfadil@knowlink.ma", desc: "Khadija El Fadil · IA" },
  { label: "Mentor", email: "youssef@knowlink.ma", desc: "Youssef El Amrani · M1" },
  { label: "Admin", email: "admin@knowlink.ma", desc: "Pr. Benali" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("khadija.elfadil@knowlink.ma");
  const [motDePasse, setMotDePasse] = useState("demo123");
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const prefill = (accountEmail) => {
    setEmail(accountEmail);
    setMotDePasse("demo123");
    setErreur("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErreur("");
    try {
      const user = await login(email.trim(), motDePasse);
      addToast(`Bienvenue sur ${APP_NAME}, ${user.nom.split(" ")[0]} !`, "success");
      navigate("/");
    } catch (err) {
      setErreur(err.message || "Identifiants invalides.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#5B50E0] via-[#4F44D6] to-[#3D32B3] p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-primary-300/20 blur-2xl" />

        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-2xl font-extrabold lowercase tracking-tight">
            {APP_NAME}
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
            {APP_TAGLINE}
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Progressez plus vite grâce au mentorat entre pairs.
          </h1>
          <p className="text-sm leading-relaxed text-white/80">
            Trouvez un mentor adapté à vos objectifs, planifiez vos sessions et
            validez vos compétences dans un espace clair et moderne.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-xs text-white/75">
          <span>Recommandations intelligentes</span>
          <span>•</span>
          <span>Suivi de parcours</span>
          <span>•</span>
          <span>Sessions &amp; évaluations</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-[#FAFAFC] px-6 py-12">
        <div className="w-full max-w-md rounded-card border border-surface-border bg-white p-8 shadow-card">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <span className="text-xl font-extrabold lowercase tracking-tight text-ink">
              {APP_NAME}
            </span>
          </div>

          <p className="eyebrow">CONNEXION</p>
          <h2 className="mt-1.5 text-2xl font-bold text-ink">
            Accéder à votre espace
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Choisissez un compte de démonstration ou saisissez vos identifiants.
          </p>

          {/* Quick role buttons */}
          <div className="mt-5 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const active = email === acc.email;
              return (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => prefill(acc.email)}
                  className={`rounded-xl border px-3 py-2 text-center transition ${
                    active
                      ? "border-primary-500 bg-primary-50 text-primary-600"
                      : "border-surface-border bg-white text-ink-muted hover:border-primary-200 hover:text-ink"
                  }`}
                >
                  <span className="block text-xs font-bold">{acc.label}</span>
                  <span className="block truncate text-[10px] opacity-80">
                    {acc.desc.split(" · ")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Adresse email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] py-2.5 pl-9 pr-3 text-sm text-ink focus:border-primary-400 focus:bg-white"
                  placeholder="vous@knowlink.ma"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="password"
                  required
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] py-2.5 pl-9 pr-3 text-sm text-ink focus:border-primary-400 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {erreur && (
              <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {erreur}
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Se connecter
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-center text-[11px] text-ink-subtle">
            Mot de passe des comptes de démonstration :{" "}
            <span className="font-semibold text-ink">demo123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
