import { ChevronDown, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";

function shortName(nom = "") {
  const parts = nom.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return nom;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white py-1 pl-1.5 pr-2.5 transition hover:border-primary-200"
      >
        <Avatar nom={user?.nom} size="xs" />
        <span className="hidden text-xs font-semibold text-ink sm:inline">
          {shortName(user?.nom)}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-subtle" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-surface-border bg-white p-1.5 shadow-soft">
          <div className="border-b border-surface-border px-2.5 py-2">
            <p className="truncate text-xs font-bold text-ink">{user?.nom}</p>
            <p className="truncate text-[11px] text-ink-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}
