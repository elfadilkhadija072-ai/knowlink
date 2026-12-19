import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-xs">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-subtle" />}
            {isLast || !item.to ? (
              <span className={isLast ? "font-semibold text-ink" : "text-ink-muted"}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="text-ink-muted transition hover:text-primary-500">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
