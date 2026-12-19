import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-primary-500 text-white hover:bg-primary-600 shadow-sm disabled:bg-primary-300",
  secondary:
    "bg-primary-50 text-primary-600 hover:bg-primary-100 disabled:opacity-50",
  outline:
    "border border-surface-border bg-white text-ink hover:bg-[#F5F6FA] hover:border-primary-200 disabled:opacity-50",
  success:
    "bg-[#16A34A] text-white hover:bg-[#15803D] disabled:bg-emerald-300",
  danger:
    "bg-[#DC2626] text-white hover:bg-[#B91C1C] disabled:bg-rose-300",
  ghost:
    "text-ink-muted hover:bg-[#F3F4F6] hover:text-ink disabled:opacity-50",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-sm",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export default Button;
