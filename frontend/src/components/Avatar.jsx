const PASTEL_PALETTES = [
  "bg-[#EFEAFE] text-[#5B50E0]",
  "bg-[#FFF1E6] text-[#C26A27]",
  "bg-[#E6F7EE] text-[#15803D]",
  "bg-[#E8F4FD] text-[#0369A1]",
  "bg-[#FCE7F3] text-[#BE185D]",
  "bg-[#FEF3C7] text-[#B45309]",
];

export function getInitials(nom = "") {
  const parts = nom.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function hashString(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }
  return hash;
}

const SIZE_CLASSES = {
  xs: "h-7 w-7 text-[11px] rounded-lg",
  sm: "h-9 w-9 text-xs rounded-xl",
  md: "h-11 w-11 text-sm rounded-xl",
  lg: "h-12 w-12 text-base rounded-2xl",
};

export function Avatar({ nom = "", size = "md", className = "" }) {
  const initials = getInitials(nom);
  const palette = PASTEL_PALETTES[hashString(initials) % PASTEL_PALETTES.length];
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center font-bold tracking-tight ${palette} ${sizeClass} ${className}`}
      aria-label={nom}
      title={nom}
    >
      {initials}
    </span>
  );
}
