import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Inbox,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ActivityList } from "../components/ActivityList";
import { Button } from "../components/Button";
import EmptyState from "../components/EmptyState";
import { MentorCard } from "../components/MentorCard";
import Modal from "../components/Modal";
import { ObjectiveCard } from "../components/ObjectiveCard";
import { SessionRow } from "../components/SessionRow";
import { Skeleton, SkeletonCard } from "../components/Skeleton";
import { StatCard } from "../components/StatCard";
import { WeeklyGoalCard } from "../components/WeeklyGoalCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../api/client";

function formatTodayEyebrow() {
  return new Date()
    .toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();
}

function getFirstName(nom = "") {
  return nom.trim().split(/\s+/)[0] || nom;
}

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const search = (outletCtx.search || "").trim().toLowerCase();

  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [recos, setRecos] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [parcours, setParcours] = useState([]);
  const [transmissions, setTransmissions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [competences, setCompetences] = useState([]);
  const [adminPending, setAdminPending] = useState([]);

  // Modal Nouvelle demande
  const [demandeOpen, setDemandeOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [selectedCompId, setSelectedCompId] = useState("");
  const [messageDemande, setMessageDemande] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validatingOrdre, setValidatingOrdre] = useState(null);
  const [actionId, setActionId] = useState(null);

  const role = user?.role || "ETUDIANT";

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const promises = [
        api.get("/dashboard").catch(() => null),
        api.get("/notifications").catch(() => ({ notifications: [] })),
        api.get("/transmissions").catch(() => ({ transmissions: [] })),
        api.get("/sessions").catch(() => ({ sessions: [] })),
      ];
      if (role === "ETUDIANT" || role === "MENTOR") {
        promises.push(
          api.get("/recommandations").catch(() => ({ recommandations: [] })),
          api.get("/parcours").catch(() => ({ parcours: [] })),
          api.get("/competences").catch(() => ({ competences: [] }))
        );
      } else if (role === "ADMIN") {
        promises.push(
          api.get("/admin/competences-a-valider").catch(() => ({ competences: [] }))
        );
      }

      const results = await Promise.all(promises);
      setDashboard(results[0]);
      setNotifications(results[1]?.notifications || []);
      setTransmissions(results[2]?.transmissions || []);
      setSessions(results[3]?.sessions || []);

      if (role === "ETUDIANT" || role === "MENTOR") {
        setRecos(results[4]?.recommandations || []);
        setParcours(results[5]?.parcours || []);
        setCompetences(results[6]?.competences || []);
      } else if (role === "ADMIN") {
        setAdminPending(results[4]?.competences || []);
      }
    } catch (err) {
      addToast(err.message || "Erreur lors du chargement.", "error");
    } finally {
      setLoading(false);
    }
  }, [role, addToast]);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  const openDemandeModal = (mentor = null) => {
    setSelectedMentor(mentor);
    const defaultComp =
      mentor?.competences_validees?.[0]?.competence?.id ||
      competences?.[0]?.id ||
      "";
    setSelectedCompId(defaultComp ? String(defaultComp) : "");
    setMessageDemande("");
    setDemandeOpen(true);
  };

  const handleCreerDemande = async (e) => {
    e.preventDefault();
    if (!selectedMentor || !selectedCompId) return;
    setSubmitting(true);
    try {
      await api.post("/transmissions", {
        mentor_id: selectedMentor.id,
        competence_id: Number(selectedCompId),
        message: messageDemande.trim() || "Demande de mentorat via Mentora.",
      });
      addToast("Demande de mentorat envoyée !", "success");
      setDemandeOpen(false);
      await chargerDonnees();
      refreshUser?.();
    } catch (err) {
      addToast(err.message || "Impossible d'envoyer la demande.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleValiderEtape = async (parcoursId, ordre) => {
    setValidatingOrdre(ordre);
    try {
      await api.post(`/parcours/${parcoursId}/etapes/${ordre}/valider`);
      addToast("Étape validée !", "success");
      await chargerDonnees();
    } catch (err) {
      addToast(err.message || "Impossible de valider l'étape.", "error");
    } finally {
      setValidatingOrdre(null);
    }
  };

  const handleAccepterTransmission = async (tid) => {
    setActionId(tid);
    try {
      await api.post(`/transmissions/${tid}/accepter`);
      addToast("Demande acceptée !", "success");
      await chargerDonnees();
    } catch (err) {
      addToast(err.message || "Erreur lors de l'acceptation.", "error");
    } finally {
      setActionId(null);
    }
  };

  const handleDemarrerSession = async (sid) => {
    setActionId(sid);
    try {
      await api.post(`/sessions/${sid}/demarrer`);
      addToast("Session démarrée !", "success");
      await chargerDonnees();
    } catch (err) {
      addToast(err.message || "Impossible de démarrer la session.", "error");
    } finally {
      setActionId(null);
    }
  };

  const handleValiderCompetenceAdmin = async (cmId) => {
    setActionId(cmId);
    try {
      await api.post(`/admin/competences/${cmId}/valider`);
      addToast("Compétence validée !", "success");
      await chargerDonnees();
    } catch (err) {
      addToast(err.message || "Erreur lors de la validation.", "error");
    } finally {
      setActionId(null);
    }
  };

  // Filtered recommendations
  const filteredRecos = useMemo(() => {
    if (!search) return recos.slice(0, 3);
    return recos
      .filter((r) => {
        const m = r.mentor || r;
        const comps = (m.competences_validees || [])
          .map((c) => c.competence?.nom || "")
          .join(" ");
        return `${m.nom || ""} ${m.filiere || ""} ${comps}`
          .toLowerCase()
          .includes(search);
      })
      .slice(0, 3);
  }, [recos, search]);

  // Derived student metrics
  const progressionMoyenne = useMemo(() => {
    if (parcours.length === 0) return 0;
    const sum = parcours.reduce((acc, p) => acc + (p.progression || 0), 0);
    return Math.round(sum / parcours.length);
  }, [parcours]);

  const sessionsTerminees = useMemo(
    () => sessions.filter((s) => s.etat === "TERMINEE").length,
    [sessions]
  );

  const sessionsAVenir = useMemo(
    () =>
      sessions.filter((s) => s.etat === "PLANIFIEE" || s.etat === "EN_COURS"),
    [sessions]
  );

  const demandesEnCours = useMemo(
    () =>
      transmissions.filter((t) =>
        ["EN_ATTENTE", "ACCEPTEE", "EN_COURS"].includes(t.statut)
      ).length,
    [transmissions]
  );

  const activeParcours = parcours[0] || null;
  const nextSession = sessionsAVenir[0] || null;

  const activityItems = useMemo(
    () =>
      notifications.slice(0, 5).map((n) => ({
        id: n.id,
        message: n.message,
        date: n.date_envoi,
        type: n.message?.toLowerCase().includes("valid") ? "validation" : "notif",
      })),
    [notifications]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  // -------------------- ADMIN DASHBOARD --------------------
  if (role === "ADMIN") {
    const kpis = dashboard?.statistiques || dashboard || {};
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{formatTodayEyebrow()}</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              <span>Bonjour {getFirstName(user?.nom)}</span>
              <Sparkles className="h-6 w-6 text-primary-500" />
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Vue d&apos;ensemble de la modération et des validations en attente.
            </p>
          </div>
          <Button onClick={() => navigate("/admin")}>
            Ouvrir la modération
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Compétences à valider"
            value={adminPending.length}
            sublabel="En attente d'approbation"
            icon={ShieldCheck}
            tone="peach"
          />
          <StatCard
            label="Actions de modération"
            value={user?.nb_actions ?? kpis.nb_actions ?? 0}
            sublabel="Enregistrées au journal"
            icon={CheckCircle2}
            tone="mint"
          />
          <StatCard
            label="Utilisateurs"
            value={kpis.nb_utilisateurs ?? kpis.utilisateurs ?? "—"}
            sublabel="Étudiants, mentors & admins"
            icon={Users}
            tone="lavender"
          />
          <StatCard
            label="Transmissions"
            value={transmissions.length}
            sublabel="Demandes sur la plateforme"
            icon={Inbox}
            tone="sky"
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="rounded-card border border-surface-border bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="eyebrow">FILE D&apos;ATTENTE</p>
                <h2 className="mt-1 text-lg font-bold text-ink">
                  Compétences à valider
                </h2>
              </div>
              <Link
                to="/admin"
                className="text-xs font-semibold text-primary-500 hover:text-primary-600"
              >
                Voir tout →
              </Link>
            </div>

            {adminPending.length === 0 ? (
              <EmptyState
                title="Aucune compétence en attente"
                description="Toutes les demandes de validation ont été traitées."
              />
            ) : (
              <ul className="divide-y divide-surface-border">
                {adminPending.slice(0, 6).map((cm) => (
                  <li
                    key={cm.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-ink">
                        {cm.competence?.nom || "Compétence"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Demandée par {cm.utilisateur_nom || "utilisateur"} · Niveau{" "}
                        {cm.niveau || "—"}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      loading={actionId === cm.id}
                      onClick={() => handleValiderCompetenceAdmin(cm.id)}
                    >
                      Valider
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <ActivityList items={activityItems} />
        </div>
      </div>
    );
  }

  // -------------------- MENTOR & ETUDIANT DASHBOARD --------------------
  const demandesEnAttenteMentor = transmissions.filter(
    (t) => t.statut === "EN_ATTENTE" && t.mentor_id === user?.id
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{formatTodayEyebrow()}</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
            <span>Bonjour {getFirstName(user?.nom)}</span>
            <Sparkles className="h-6 w-6 text-primary-500" />
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {role === "MENTOR"
              ? "Gérez vos demandes reçues, vos sessions à animer et votre progression."
              : "Retrouvez vos mentors recommandés, votre prochaine session et vos objectifs."}
          </p>
        </div>

        <Button onClick={() => openDemandeModal(recos[0]?.mentor || null)}>
          <Plus className="h-4 w-4" />
          Nouvelle demande
        </Button>
      </div>

      {/* 4 StatCards */}
      {role === "MENTOR" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Capacité utilisée"
            value={`${user?.charge_actuelle ?? demandesEnAttenteMentor.length} / ${user?.capacite_max ?? 3}`}
            sublabel="Étudiants accompagnés"
            icon={Users}
            tone="lavender"
          />
          <StatCard
            label="Note moyenne"
            value={
              user?.note_moyenne > 0
                ? `${user.note_moyenne.toFixed(1)} / 5`
                : "Nouveau"
            }
            sublabel={`${user?.nb_evaluations ?? 0} évaluation(s)`}
            icon={Star}
            tone="peach"
          />
          <StatCard
            label="Sessions à venir"
            value={sessionsAVenir.length}
            sublabel={`${sessionsTerminees} réalisée(s)`}
            icon={Calendar}
            tone="mint"
          />
          <StatCard
            label="Demandes en attente"
            value={demandesEnAttenteMentor.length}
            sublabel="À accepter ou planifier"
            icon={Inbox}
            tone="sky"
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Mon parcours"
            value={`${progressionMoyenne}%`}
            badge={progressionMoyenne > 0 ? "+12%" : undefined}
            sublabel={`${parcours.length} parcours actif(s)`}
            icon={Compass}
            tone="lavender"
          />
          <StatCard
            label="Sessions réalisées"
            value={sessionsTerminees}
            sublabel={`${sessionsAVenir.length} à venir`}
            icon={Calendar}
            tone="peach"
          />
          <StatCard
            label="Compétences acquises"
            value={user?.nb_competences_validees ?? 0}
            sublabel="Validées par un administrateur"
            icon={Award}
            tone="mint"
          />
          <StatCard
            label="Demandes en cours"
            value={demandesEnCours}
            sublabel="Transmissions actives"
            icon={Inbox}
            tone="sky"
          />
        </div>
      )}

      {/* Main grid: wide left + 360px right */}
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          {/* Mentor: Demandes à traiter */}
          {role === "MENTOR" && demandesEnAttenteMentor.length > 0 && (
            <section className="rounded-card border border-surface-border bg-white p-5 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="eyebrow">ACTION REQUISE</p>
                  <h2 className="mt-0.5 text-lg font-bold text-ink">
                    Demandes à traiter
                  </h2>
                </div>
                <Link
                  to="/transmissions"
                  className="text-xs font-semibold text-primary-500 hover:text-primary-600"
                >
                  Voir tout →
                </Link>
              </div>
              <ul className="divide-y divide-surface-border">
                {demandesEnAttenteMentor.slice(0, 3).map((t) => (
                  <li
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-ink">
                        {t.competence?.nom} · {t.apprenant_nom}
                      </p>
                      <p className="text-xs text-ink-muted">{t.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        loading={actionId === t.id}
                        onClick={() => handleAccepterTransmission(t.id)}
                      >
                        Accepter
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate("/transmissions")}
                      >
                        Planifier
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Recommandés pour vous */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">RECOMMANDÉS POUR VOUS</p>
                <h2 className="mt-0.5 text-lg font-bold text-ink">
                  Des mentors qui vous correspondent
                </h2>
              </div>
              <Link
                to="/recommandations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-500 hover:text-primary-600"
              >
                Voir tout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {filteredRecos.length === 0 ? (
              <EmptyState
                title="Aucun mentor trouvé"
                description="Ajustez votre recherche ou consultez la liste complète des mentors."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredRecos.map((reco) => (
                  <MentorCard
                    key={reco.mentor?.id ?? reco.id}
                    recommandation={reco}
                    onVoirProfil={() => navigate("/recommandations")}
                    onDemander={(mentor) => openDemandeModal(mentor)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* À venir */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">À VENIR</p>
                <h2 className="mt-0.5 text-lg font-bold text-ink">
                  Votre prochaine session
                </h2>
              </div>
              <Link
                to="/sessions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-500 hover:text-primary-600"
              >
                Toutes les sessions
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {nextSession ? (
              <div className="space-y-3">
                <SessionRow
                  session={nextSession}
                  role={role}
                  onClick={() => navigate("/sessions")}
                />
                {role === "MENTOR" && nextSession.etat === "PLANIFIEE" && (
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      loading={actionId === nextSession.id}
                      onClick={() => handleDemarrerSession(nextSession.id)}
                    >
                      Démarrer la session
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <EmptyState
                title="Aucune session planifiée"
                description="Envoyez une demande à un mentor pour planifier votre prochaine session."
              />
            )}
          </section>
        </div>

        {/* Right column */}
        <aside className="space-y-5">
          <ObjectiveCard
            parcours={activeParcours}
            onValiderEtape={handleValiderEtape}
            validatingOrdre={validatingOrdre}
          />
          <WeeklyGoalCard count={sessionsTerminees} />
          <ActivityList items={activityItems} />
        </aside>
      </div>

      {/* Modal Nouvelle demande */}
      <Modal
        open={demandeOpen}
        onClose={() => setDemandeOpen(false)}
        title="Nouvelle demande de mentorat"
      >
        <form onSubmit={handleCreerDemande} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Mentor
            </label>
            <select
              required
              value={selectedMentor?.id || ""}
              onChange={(e) => {
                const found = recos.find(
                  (r) => String((r.mentor || r).id) === e.target.value
                );
                setSelectedMentor(found ? found.mentor || found : null);
              }}
              className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] px-3 py-2.5 text-sm text-ink focus:border-primary-400 focus:bg-white"
            >
              <option value="">Choisir un mentor…</option>
              {recos.map((r) => {
                const m = r.mentor || r;
                return (
                  <option key={m.id} value={m.id}>
                    {m.nom} ({m.filiere})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Compétence
            </label>
            <select
              required
              value={selectedCompId}
              onChange={(e) => setSelectedCompId(e.target.value)}
              className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] px-3 py-2.5 text-sm text-ink focus:border-primary-400 focus:bg-white"
            >
              <option value="">Choisir une compétence…</option>
              {competences.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Message
            </label>
            <textarea
              rows={3}
              value={messageDemande}
              onChange={(e) => setMessageDemande(e.target.value)}
              placeholder="Décrivez brièvement votre objectif ou vos questions…"
              className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] px-3 py-2.5 text-sm text-ink focus:border-primary-400 focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDemandeOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={submitting}>
              Envoyer la demande
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
