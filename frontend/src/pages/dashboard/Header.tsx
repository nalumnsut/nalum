import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";
import GlobalSearchModal from "@/components/GlobalSearchModal";
import { PreloadLink } from "@/components/PreloadLink";
import { Glyph } from "@/components/dashboard/Glyph";
import nsutLogo from "@/assets/nsut-logo.svg";

// Phone-only top row: brand, search and notifications. Desktop has no header
// bar at all — the sidebar carries search, notifications and the viewer, and
// every page owns its own heading. Profile and settings live behind the
// avatar in the phone tab bar.
const Header = () => {
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    setIsSearchOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 bg-card/95 px-4 backdrop-blur md:hidden">
      <PreloadLink to="/dashboard" className="flex shrink-0 items-center gap-2">
        <img src={nsutLogo} alt="" width={28} height={28} className="h-7 w-7" />
        <span className="text-[17px] font-extrabold tracking-[-0.03em] text-foreground">
          <span className="text-vermilion">N</span>SUT <span className="text-vermilion">Alum</span>ni
        </span>
      </PreloadLink>

      <div className="min-w-0 flex-1" />

      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
        aria-label="Search"
      >
        <Search className="h-[21px] w-[21px]" />
      </button>
      <GlobalSearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />

      <Link
        to="/dashboard/notifications"
        className="relative flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-secondary"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      >
        <Glyph name="bell" active={unreadCount > 0} size={23} />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-vermilion ring-2 ring-card" />
        )}
      </Link>
    </header>
  );
};

export default Header;
