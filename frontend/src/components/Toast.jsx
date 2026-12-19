import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const TOAST_STYLES = {
  success: {
    container: "border-emerald-200 bg-white text-emerald-900",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  error: {
    container: "border-red-200 bg-white text-red-900",
    icon: AlertCircle,
    iconColor: "text-red-600",
  },
  info: {
    container: "border-blue-200 bg-white text-slate-900",
    icon: Info,
    iconColor: "text-[#1E3A8A]",
  },
};

export default function Toast({ toast, onClose }) {
  const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = cfg.icon;

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${cfg.container}`}
      role="alert"
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
      <div className="flex-1 text-sm">
        {toast.title && <p className="font-semibold">{toast.title}</p>}
        <p className="text-slate-600">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer la notification"
        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
