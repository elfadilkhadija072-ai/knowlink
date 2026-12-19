import { Bell } from "lucide-react";
import { Link } from "react-router-dom";

export function NotificationBell({ unreadCount = 0 }) {
  return (
    <Link
      to="/notifications"
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-white text-ink-muted transition hover:border-primary-200 hover:text-primary-500"
      aria-label={`Notifications (${unreadCount} non lues)`}
      title="Notifications"
    >
      <Bell className="h-4 w-4" />
      {unreadCount > 0 && (
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
      )}
    </Link>
  );
}
