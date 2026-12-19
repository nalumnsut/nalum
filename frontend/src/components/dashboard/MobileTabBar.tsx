import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, Plus } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { createItemsFor } from "@/components/dashboard/createItems";
import { PreloadLink } from "@/components/PreloadLink";
import { Glyph, GlyphName } from "@/components/dashboard/Glyph";
import UserAvatar from "@/components/UserAvatar";
import ProfileMenu from "@/components/ProfileMenu";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/context/ProfileContext";
import { cn } from "@/lib/utils";

interface MobileTabBarProps {
  unreadMessages: number;
  pendingRequests: number;
}

interface Tab {
  to: string;
  label: string;
  glyph: GlyphName;
  active: boolean;
  dot?: boolean;
}

// Phone navigation: a floating ink bar with icon-only tabs, plus a separate
// white Create button. The active tab is a white circle with its glyph lit;
// idle glyphs are grey with their details cut in the bar colour.
export const MobileTabBar = ({ unreadMessages, pendingRequests }: MobileTabBarProps) => {
  const location = useLocation();
  const { profile } = useProfile();
  const { user } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const navigate = useNavigate();
  const path = location.pathname;

  const tabs: Tab[] = [
    { to: "/dashboard", label: "Home", glyph: "home", active: path === "/dashboard" },
    {
      to: "/dashboard/alumni",
      label: "Network",
      glyph: "network",
      active: path.startsWith("/dashboard/alumni"),
      dot: pendingRequests > 0,
    },
    {
      to: "/dashboard/events",
      label: "Events",
      glyph: "events",
      active: path.startsWith("/dashboard/events"),
    },
    {
      to: "/dashboard/chat",
      label: "Messages",
      glyph: "messages",
      active: path.startsWith("/dashboard/chat"),
      dot: unreadMessages > 0,
    },
  ];

  return (
    <>
      {/* White fade under the floating bar, so content scrolling up from
          below dissolves into it instead of being cut off by its edge. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-30 md:hidden",
          path.startsWith("/dashboard/chat") ? "h-[96px]" : "h-36",
          "bg-[linear-gradient(to_top,hsl(var(--card))_0%,hsl(var(--card))_45%,hsl(var(--card)/0.85)_65%,hsl(var(--card)/0)_100%)]",
        )}
      />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center gap-2.5 px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
        <nav
          aria-label="App"
          className="pointer-events-auto flex h-16 flex-1 items-center justify-between rounded-full bg-[var(--g-bar)] px-2.5 shadow-[0_10px_26px_rgba(20,20,20,0.22)]"
        >
          {tabs.map((tab) => (
            <PreloadLink
              key={tab.to}
              to={tab.to}
              aria-label={tab.label}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "relative flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                tab.active && "bg-white",
              )}
            >
              <Glyph name={tab.glyph} active={tab.active} surface="dark" size={24} />
              {tab.dot && !tab.active && (
                <span className="absolute right-[9px] top-[9px] h-[9px] w-[9px] rounded-full bg-[#E5553A] ring-2 ring-[var(--g-ink)]" />
              )}
            </PreloadLink>
          ))}
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(true)}
            aria-label="You: profile and settings"
            className="flex h-12 w-12 items-center justify-center rounded-full"
          >
            <UserAvatar
              src={profile?.profile_picture}
              name={profile?.user?.name || "You"}
              size="sm"
              className={cn(
                "ring-2 transition-shadow",
                isProfileMenuOpen ? "ring-white" : "ring-transparent",
              )}
            />
          </button>
        </nav>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          aria-label="Create"
          aria-haspopup="dialog"
          aria-expanded={isCreateOpen}
          className="pointer-events-auto flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-[#141414] shadow-[0_0_0_1px_rgba(20,20,20,0.08),0_10px_22px_rgba(20,20,20,0.18)]"
        >
          <Plus
            className={cn("h-[26px] w-[26px] transition-transform duration-200", isCreateOpen && "rotate-45")}
            strokeWidth={2.4}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* The + opens the same choices as Home's Create menu. */}
      <Drawer open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DrawerContent className="rounded-t-[28px] border-0 px-3 pb-[max(16px,env(safe-area-inset-bottom))] md:hidden">
          <div className="px-2 pb-2 pt-3">
            <DrawerTitle className="dash-h2">Create</DrawerTitle>
            <DrawerDescription className="text-[13px] text-muted-foreground">
              What would you like to start?
            </DrawerDescription>
          </div>
          <ul className="flex flex-col gap-1.5">
            {createItemsFor(user?.role).map(({ to, icon: Icon, label, hint }) => (
              <li key={to}>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    navigate(to);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-2xl bg-[var(--g-soft)] px-4 py-3.5 text-left active:bg-secondary"
                >
                  <span className="tile-gl flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-bold text-foreground">{label}</span>
                    <span className="block text-[12.5px] text-muted-foreground">{hint}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>

      <ProfileMenu isOpen={isProfileMenuOpen} onClose={() => setIsProfileMenuOpen(false)} />
    </>
  );
};

export default MobileTabBar;
