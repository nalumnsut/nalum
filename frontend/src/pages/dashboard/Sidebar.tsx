import { useState } from "react";
import { useLocation } from "react-router-dom";
import { LogOut, Search } from "lucide-react";
import { PreloadLink } from "@/components/PreloadLink";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/context/ProfileContext";
import nsutLogo from "@/assets/nsut-logo.svg";
import { useConversations } from "@/hooks/useConversations";
import { cn } from "@/lib/utils";
import { useContributionPopup } from "@/context/ContributionPopupContext";
import { Glyph, GlyphName } from "@/components/dashboard/Glyph";
import UserAvatar from "@/components/UserAvatar";
import NotificationsPopover from "@/components/NotificationsPopover";
import GlobalSearchModal from "@/components/GlobalSearchModal";
import ThemeToggle from "@/components/dashboard/ThemeToggle";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { BRANCH_ABBREVIATIONS } from "@/constants/branches";

interface SidebarProps {
  onNavigate?: () => void;
}

interface NavItem {
  to: string;
  label: string;
  glyph: GlyphName;
  badge?: number;
}

/** "CSE ’27 · Student" — the line under the viewer's name. */
const describeViewer = (batch?: string, branch?: string, role?: string) => {
  const year = batch ? `’${String(batch).slice(-2)}` : "";
  const short = branch ? BRANCH_ABBREVIATIONS[branch] || branch : "";
  const cls = [short, year].filter(Boolean).join(" ");
  const who = role ? role.charAt(0).toUpperCase() + role.slice(1) : "";
  return [cls, who].filter(Boolean).join(" · ");
};

// Desktop navigation. It sits straight on the ground colour (no panel of its
// own); the active item is the only white thing in it, with its glyph lit.
const Sidebar = ({ onNavigate }: SidebarProps) => {
  const { logout, user } = useAuth();
  const { profile } = useProfile();
  const location = useLocation();
  const { conversations } = useConversations();
  const openContributionPopup = useContributionPopup();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  useSearchShortcut(setIsSearchOpen);

  const unreadCount = conversations.reduce(
    (acc: number, conv: { unreadCount?: number }) => acc + (conv.unreadCount || 0),
    0,
  );

  const isActive = (path: string) =>
    path === "/dashboard"
      ? location.pathname === "/dashboard"
      : location.pathname === path || location.pathname.startsWith(path + "/");

  const isAlumni = user?.role === "alumni";

  const mainItems: NavItem[] = [
    { to: "/dashboard", label: "Home", glyph: "home" },
    { to: "/dashboard/alumni", label: "Network", glyph: "network" },
    { to: "/dashboard/chat", label: "Messages", glyph: "messages", badge: unreadCount },
    { to: "/dashboard/events", label: "Events", glyph: "events" },
    { to: "/dashboard/posts", label: "Posts", glyph: "posts" },
  ];

  const moreItems: NavItem[] = [
    { to: "/dashboard/resources", label: "Study resources", glyph: "resources" },
    { to: "/dashboard/queries", label: "Help desk", glyph: "help" },
  ];

  const name = profile?.user?.name || user?.name || "You";

  return (
    <aside className="sticky top-0 flex h-full w-[248px] flex-col gap-5 overflow-y-auto py-3.5 pl-1.5 pr-2 scrollbar-hide">
      {/* Brand */}
      <PreloadLink
        to="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-2.5 px-2"
      >
        <img src={nsutLogo} alt="" className="h-9 w-9" />
        <span className="leading-none">
          <span className="block text-[19px] font-extrabold tracking-[-0.03em] text-foreground">
            NSUT Alumni
          </span>
          <span className="mt-1 block text-[11.5px] font-medium text-muted-foreground">
            Alumni network
          </span>
        </span>
      </PreloadLink>

      {/* Search + notifications */}
      <div className="mx-1 flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className="flex h-[42px] min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-card pl-3 pr-2 text-[13.5px] text-muted-foreground shadow-[0_0_0_1px_var(--g-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--g-line-strong)]"
      >
        <Search className="h-[17px] w-[17px]" aria-hidden="true" />
        <span className="flex-1 text-left">Search</span>
        <kbd className="inline-flex h-6 items-center rounded-[7px] bg-secondary px-1.5 font-sans text-[11.5px] font-semibold">
          Ctrl K
        </kbd>
      </button>
        <NotificationsPopover />
      </div>
      <GlobalSearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />

      {/* Main destinations */}
      <nav aria-label="Dashboard" className="flex flex-col gap-0.5">
        {mainItems.map(({ to, label, glyph, badge }) => {
          const active = isActive(to);
          return (
            <PreloadLink
              key={to}
              to={to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-[14px] pl-3 pr-2.5 text-[14.5px] transition-colors",
                active
                  ? "bg-card font-bold text-foreground shadow-[0_0_0_1px_var(--g-line),0_1px_3px_rgba(20,20,20,0.05)]"
                  : "font-medium text-[var(--g-text2)] hover:bg-card/60",
              )}
            >
              <Glyph name={glyph} active={active} />
              <span className="flex-1">{label}</span>
              {!!badge && badge > 0 && (
                <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-vermilion px-1.5 text-[11.5px] font-bold text-vermilion-foreground">
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
            </PreloadLink>
          );
        })}
      </nav>

      {/* Secondary destinations */}
      <div className="flex flex-col gap-0.5">
        <span className="dash-label px-3 pb-1.5">More</span>
        {moreItems.map(({ to, label, glyph }) => {
          const active = isActive(to);
          return (
            <PreloadLink
              key={to}
              to={to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl pl-[13px] pr-2.5 text-sm transition-colors",
                active
                  ? "bg-card font-bold text-foreground shadow-[0_0_0_1px_var(--g-line)]"
                  : "font-medium text-[var(--g-text2)] hover:bg-card/60",
              )}
            >
              <Glyph name={glyph} active={active} size={19} />
              <span className="flex-1">{label}</span>
            </PreloadLink>
          );
        })}
        {isAlumni && (
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              openContributionPopup();
            }}
            className="flex h-10 items-center gap-3 rounded-xl pl-[13px] pr-2.5 text-left text-sm font-medium text-[var(--g-text2)] transition-colors hover:bg-card/60"
          >
            <Glyph name="give" size={19} />
            <span className="flex-1">Give back</span>
          </button>
        )}
      </div>

      {/* Viewer */}
      <div className="mt-auto flex flex-col gap-1.5">
        <PreloadLink
          to="/dashboard/profile"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-[14px] px-2 py-2 transition-colors hover:bg-[var(--g-tonal)] focus-visible:bg-[var(--g-tonal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--g-ink)]"
        >
          <UserAvatar src={profile?.profile_picture} name={name} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-foreground">{name}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {describeViewer(profile?.batch, profile?.branch, user?.role) || "View profile"}
            </span>
          </span>
        </PreloadLink>
        <ThemeToggle className="mx-1 flex" />
        <button
          type="button"
          onClick={logout}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-[var(--g-text2)] transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
