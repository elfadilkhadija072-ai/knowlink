import { Star } from "lucide-react";

export default function StarRating({ value = 0, onChange, max = 5, size = "md", readOnly = false }) {
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";
  const interactive = !readOnly && typeof onChange === "function";

  return (
    <div className="inline-flex items-center gap-1" role={interactive ? "radiogroup" : undefined} aria-label="Note sur 5">
      {Array.from({ length: max }, (_, idx) => {
        const starVal = idx + 1;
        const filled = starVal <= Math.round(value);
        return interactive ? (
          <button
            key={starVal}
            type="button"
            onClick={() => onChange(starVal)}
            aria-label={`${starVal} étoile${starVal > 1 ? "s" : ""}`}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={`${iconSize} ${
                filled ? "fill-amber-400 text-amber-400" : "text-slate-300"
              }`}
            />
          </button>
        ) : (
          <Star
            key={starVal}
            className={`${iconSize} ${
              filled ? "fill-amber-400 text-amber-400" : "text-slate-200"
            }`}
          />
        );
      })}
    </div>
  );
}
