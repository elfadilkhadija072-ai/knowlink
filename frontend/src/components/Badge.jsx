const STYLES = {
  EN_ATTENTE: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTEE: "bg-blue-50 text-blue-700 border-blue-200",
  EN_COURS: "bg-violet-50 text-violet-700 border-violet-200",
  PLANIFIEE: "bg-sky-50 text-sky-700 border-sky-200",
  TERMINEE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REFUSEE: "bg-red-50 text-red-700 border-red-200",
  ETUDIANT: "bg-blue-50 text-blue-700 border-blue-200",
  MENTOR: "bg-violet-50 text-violet-700 border-violet-200",
  ADMIN: "bg-amber-50 text-amber-700 border-amber-200",
  VALIDEE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PUBLIC: "bg-slate-100 text-slate-700 border-slate-200",
  TOUS: "bg-slate-100 text-slate-700 border-slate-200",
  NEUTRE: "bg-slate-100 text-slate-700 border-slate-200",
};

const LABELS = {
  EN_ATTENTE: "En attente",
  ACCEPTEE: "Acceptée",
  EN_COURS: "En cours",
  PLANIFIEE: "Planifiée",
  TERMINEE: "Terminée",
  REFUSEE: "Refusée",
  ETUDIANT: "Étudiant",
  MENTOR: "Mentor",
  ADMIN: "Administrateur",
  VALIDEE: "Validée",
};

export default function Badge({ status, children, className = "" }) {
  const key = status || "NEUTRE";
  const style = STYLES[key] || STYLES.NEUTRE;
  const label = children || LABELS[key] || key;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}
