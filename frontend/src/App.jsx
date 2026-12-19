import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { Spinner } from "./components/Spinner";
import { useAuth } from "./context/AuthContext";
import AdminPage from "./pages/AdminPage";
import CompetencesPage from "./pages/CompetencesPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import NotificationsPage from "./pages/NotificationsPage";
import { AccessDeniedPage, NotFoundPage } from "./pages/NotFoundPage";
import ParametresPage from "./pages/ParametresPage";
import ParcoursPage from "./pages/ParcoursPage";
import RecommandationsPage from "./pages/RecommandationsPage";
import RoutesPage from "./pages/RoutesPage";
import SessionsPage from "./pages/SessionsPage";
import StatistiquesPage from "./pages/StatistiquesPage";
import TransmissionsPage from "./pages/TransmissionsPage";
import UmlPage from "./pages/UmlPage";

function ProtectedRoute({ role = "TOUS", children }) {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Spinner label="Vérification de la session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRole(role)) {
    return <AccessDeniedPage />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/recommandations"
          element={
            <ProtectedRoute role="ETUDIANT">
              <RecommandationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parcours"
          element={
            <ProtectedRoute role="ETUDIANT">
              <ParcoursPage />
            </ProtectedRoute>
          }
        />
        <Route path="/transmissions" element={<TransmissionsPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route
          path="/competences"
          element={
            <ProtectedRoute role="ETUDIANT">
              <CompetencesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/parametres" element={<ParametresPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/competences"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/moderation"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/journal"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="/statistiques" element={<StatistiquesPage />} />
        <Route path="/uml" element={<UmlPage />} />
        <Route
          path="/routes"
          element={
            <ProtectedRoute role="ADMIN">
              <RoutesPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
