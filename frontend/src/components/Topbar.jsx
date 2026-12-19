import { Menu } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { NotificationBell } from "./NotificationBell";
import { SearchBox } from "./SearchBox";
import { UserMenu } from "./UserMenu";

export function Topbar({
  breadcrumbItems = [],
  search = "",
  onSearchChange,
  unreadCount = 0,
  user,
  onLogout,
  onOpenMobile,
}) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-surface-border bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border text-ink-muted hover:bg-[#F5F6FA] lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="hidden flex-1 justify-center md:flex">
        <SearchBox value={search} onChange={onSearchChange} />
      </div>

      <div className="flex items-center gap-2.5">
        <NotificationBell unreadCount={unreadCount} />
        <UserMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
