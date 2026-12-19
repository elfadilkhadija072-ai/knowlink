import { useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { api } from "../api/client";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import { Spinner } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";

export default function NotificationsPage() {
  const { data, loading, reload } = useApi("/api/notifications");
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const notifications = data?.notifications || [];
  const nonLues = notifications.filter((n) => !n.lue);

  const marquerLue = async (id) => {
    try {
      await api.post(`/api/notifications/${id}/lue`);
      await reload();
      await refreshUser();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toutMarquerLu = async () => {
    if (nonLues.length === 0) return;
    setBusy(true);
    try {
      await Promise.all(nonLues.map((n) => api.post(`/api/notifications/${n.id}/lue`)));
      toast.success("Toutes les notifications ont été marquées comme lues.");
      await reload();
      await refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          {nonLues.length} notification{nonLues.length > 1 ? "s" : ""} non lue
          {nonLues.length > 1 ? "s" : ""}.
        </p>
        {nonLues.length > 0 && (
          <Button variant="secondary" size="sm" loading={busy} onClick={toutMarquerLu}>
            <CheckCheck className="h-4 w-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {loading ? (
        <Spinner label="Chargement des notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Aucune notification"
          description="Les événements liés à vos mentorats et compétences s'afficheront ici."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-4 ${
                n.lue ? "bg-white" : "border-blue-200 bg-blue-50/40"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    n.lue ? "bg-slate-200" : "bg-[#1E3A8A]"
                  }`}
                />
                <div>
                  <p className={`text-sm ${n.lue ? "text-slate-600" : "font-medium text-slate-900"}`}>
                    {n.message}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {n.lue ? "Lue" : "Non lue"}
                  </p>
                </div>
              </div>

              {!n.lue && (
                <Button size="sm" variant="secondary" onClick={() => marquerLue(n.id)}>
                  <Check className="h-3.5 w-3.5" />
                  Marquer comme lue
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
