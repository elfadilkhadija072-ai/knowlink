import { Search } from "lucide-react";
import { useEffect, useRef } from "react";

export function SearchBox({
  value = "",
  onChange,
  placeholder = "Rechercher un mentor, une compétence…",
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-surface-border bg-[#FAFAFC] py-2 pl-9 pr-16 text-xs text-ink placeholder:text-ink-subtle transition focus:border-primary-300 focus:bg-white"
      />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-surface-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink-subtle sm:inline-block">
        Ctrl K
      </kbd>
    </div>
  );
}
