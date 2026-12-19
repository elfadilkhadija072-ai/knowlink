import { Loader2 } from "lucide-react";

export function Spinner({ label = "Chargement..." }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-[#1E3A8A]" />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className = "h-4 w-full" }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/80 ${className}`} />;
}
