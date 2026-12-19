import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const ROUTE_TITLES = {
  "/": "Vue d'ensemble",
  "/recommandations": "Trouver un mentor",
  "/parcours": "Mon parcours",
  "/transmissions": "Demandes reçues",
  "/sessions": "Mes sessions",
  "/competences": "Compétences",
  "/notifications": "Notifications",
  "/parametres": "Paramètres",
  "/admin": "Administration",
  "/admin/competences": "Compétences à valider",
  "/admin/moderation": "Modération",
  "/admin/journal": "Journal",
  "/statistiques": "Statistiques",
  "/uml": "Classes UML",
  "/routes": "Routes Flask",
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [recoCount, setRecoCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (user?.role === "ETUDIANT" || user?.role === "MENTOR") {
      api
        .get("/recommandations")
        .then((res) => {
          if (active) setRecoCount((res?.recommandations || []).length);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const pageLabel = ROUTE_TITLES[location.pathname] || "Vue d'ensemble";
  const breadcrumbItems = [
    { label: "Tableau de bord", to: "/" },
    { label: pageLabel },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      <Sidebar
        user={user}
        onLogout={handleLogout}
        unreadCount={user?.notifications_non_lues || 0}
        recoCount={recoCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <Topbar
          breadcrumbItems={breadcrumbItems}
          search={search}
          onSearchChange={setSearch}
          unreadCount={user?.notifications_non_lues || 0}
          user={user}
          onLogout={handleLogout}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1320px]">
            <Outlet context={{ search, setSearch }} />
          </div>
        </main>
      </div>
    </div>
  );
}
