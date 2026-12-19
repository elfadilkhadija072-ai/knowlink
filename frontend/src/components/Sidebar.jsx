import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronsUpDown,
  ClipboardList,
  Compass,
  GitBranch,
  Home,
  Inbox,
  LogOut,
  Map as MapIcon,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { APP_NAME } from "../config";
import { Avatar } from "./Avatar";

const NIVEAU_LABELS = {
  L1: "Licence 1",
  L2: "Licence 2",
  L3: "Licence 3",
  M1: "Master 1",
  M2: "Master 2",
  DOCTORAT: "Doctorat",
};

const ROLE_SPACE = {
  ETUDIANT: "Espace étudiant",
  MENTOR: "Espace mentor",
  ADMIN: "Espace admin",
};

function getMenuItems(role, recoCount = 0) {
  if (role === "ADMIN") {
    return [
      { to: "/", label: "Vue d'ensemble", icon: Home, end: true },
      { to: "/admin/competences", label: "Compétences à valider", icon: ShieldCheck },
      { to: "/admin/moderation", label: "Modération", icon: Inbox },
      { to: "/admin/journal", label: "Journal", icon: ClipboardList },
      { to: "/routes", label: "Routes Flask", icon: MapIcon },
      { to: "/statistiques", label: "Statistiques", icon: BarChart3 },
    ];
  }
  const base = [
    { to: "/", label: "Vue d'ensemble", icon: Home, end: true },
    {
      to: "/recommandations",
      label: "Trouver un mentor",
      icon: Users,
      badge: recoCount > 0 ? recoCount : null,
    },
    { to: "/parcours", label: "Mon parcours", icon: Compass },
    { to: "/sessions", label: "Mes sessions", icon: Calendar },
    { to: "/competences", label: "Compétences", icon: Award },
  ];
  if (role === "MENTOR") {
    base.push(
      { to: "/transmissions", label: "Demandes reçues", icon: Inbox },
      { to: "/sessions", label: "Sessions à animer", icon: BookOpen }
    );
  }
  return base;
}

export function Sidebar({
  user,
  onLogout,
  unreadCount = 0,
  recoCount = 0,
  mobileOpen = false,
  onCloseMobile,
}) {
  const role = user?.role || "ETUDIANT";
  const items = getMenuItems(role, recoCount);
  const spaceLabel = ROLE_SPACE[role] || "Espace étudiant";
  const niveauText = user?.niveau ? NIVEAU_LABELS[user.niveau] || user.niveau : "";
  const userSubtitle =
    role === "ADMIN"
      ? "Administrateur"
      : `${role === "MENTOR" ? "Mentor" : "Étudiant"}${
          niveauText ? ` · ${niveauText}` : ""
        }`;

  const content = (
    <div className="flex h-full w-[260px] flex-col border-r border-surface-border bg-white">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow-sm">
            <Sparkles className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <span className="text-lg font-extrabold lowercase tracking-tight text-ink">
            {APP_NAME}
          </span>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-ink-muted hover:bg-[#F3F4F6] lg:hidden"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Workspace selector card */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between rounded-xl border border-surface-border bg-[#FAFAFC] px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">{spaceLabel}</p>
            <p className="truncate text-[11px] text-ink-muted">
              {user?.filiere || (role === "ADMIN" ? "Administration" : "IA")}
              {user?.niveau ? ` · ${user.niveau}` : ""}
            </p>
          </div>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-subtle" />
        </div>
      </div>

      {/* Scrollable navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        <div>
          <p className="eyebrow px-2.5 pb-2">ESPACE DE TRAVAIL</p>
          <ul className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={`${item.to}-${item.label}`}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                        isActive
                          ? "bg-primary-50 font-semibold text-primary-600"
                          : "text-ink-muted hover:bg-[#F5F6FA] hover:text-ink"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge != null && (
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-100 px-1.5 text-[10px] font-bold text-primary-600">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="eyebrow px-2.5 pb-2">OUTILS</p>
          <ul className="space-y-1">
            <li>
              <NavLink
                to="/notifications"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-primary-50 font-semibold text-primary-600"
                      : "text-ink-muted hover:bg-[#F5F6FA] hover:text-ink"
                  }`
                }
              >
                <Bell className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="flex-1">Notifications</span>
                {unreadCount > 0 && (
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/uml"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-primary-50 font-semibold text-primary-600"
                      : "text-ink-muted hover:bg-[#F5F6FA] hover:text-ink"
                  }`
                }
              >
                <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="flex-1">Classes UML</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/parametres"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-primary-50 font-semibold text-primary-600"
                      : "text-ink-muted hover:bg-[#F5F6FA] hover:text-ink"
                  }`
                }
              >
                <Settings className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="flex-1">Paramètres</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>

      {/* Help card */}
      <div className="px-4 pb-3">
        <div className="rounded-2xl bg-pastel-lavender p-4">
          <p className="text-xs font-bold text-ink">Besoin d&apos;un coup de main ?</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
            Découvrez l&apos;architecture et le fonctionnement de {APP_NAME}.
          </p>
          <Link
            to="/uml"
            onClick={onCloseMobile}
            className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-primary-600 hover:text-primary-700"
          >
            Consulter le guide
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* User block */}
      <div className="border-t border-surface-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Avatar nom={user?.nom} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-ink">{user?.nom}</p>
            <p className="truncate text-[11px] text-ink-muted">{userSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-rose-50 hover:text-rose-600"
            title="Déconnexion"
            aria-label="Déconnexion"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#14183A]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full">{content}</aside>
        </div>
      )}
    </>
  );
}
