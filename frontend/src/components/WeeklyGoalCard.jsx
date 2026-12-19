import { Flame } from "lucide-react";
import { WEEKLY_GOAL_TARGET } from "../config";

export function WeeklyGoalCard({ count = 0, target = WEEKLY_GOAL_TARGET }) {
  const segments = 4;
  const filledSegments = Math.min(
    segments,
    Math.round((Math.min(count, target) / Math.max(target, 1)) * segments)
  );

  return (
    <div className="rounded-card bg-gradient-to-br from-[#5B50E0] via-[#4F44D6] to-[#3D32B3] p-5 text-white shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/75">
            OBJECTIF HEBDOMADAIRE
          </p>
          <h3 className="mt-1.5 text-base font-bold">
            Vous êtes sur votre lancée !
          </h3>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
          <Flame className="h-4 w-4 text-amber-300" />
        </span>
      </div>

      <p className="mt-2 text-xs text-white/80">
        {count} / {target} session{target > 1 ? "s" : ""} réalisée
        {count > 1 ? "s" : ""} cette semaine.
      </p>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition ${
              i < filledSegments ? "bg-white" : "bg-white/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
