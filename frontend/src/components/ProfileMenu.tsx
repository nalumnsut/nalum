import { PreloadLink } from "@/components/PreloadLink";
import ThemeToggle from "@/components/dashboard/ThemeToggle";
import { X, BookOpen, Newspaper, FileText, Calendar, HelpCircle, Heart, LogOut, Settings } from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import { useProfile } from "@/context/ProfileContext";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { useContributionPopup } from "@/context/ContributionPopupContext";

interface ProfileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProfileMenu = ({ isOpen, onClose }: ProfileMenuProps) => {
  const { profile } = useProfile();
  const { logout, user } = useAuth();
  const openContributionPopup = useContributionPopup();
  
  if (!profile?.user) return null;

  const canCreate = ["alumni", "faculty", "admin"].includes(
    user?.role ?? profile.user.role ?? ""
  );
  const isAlumni = (user?.role ?? profile.user.role) === "alumni";

  // The tab bar only fits four destinations, so the rest live here.
  const menuItems = [
    {
      icon: Newspaper,
      label: "Posts",
      href: "/dashboard/posts",
      show: true,
      description: "Community posts and discussions",
    },
    {
      icon: FileText,
      label: "My Posts",
      href: "/dashboard/posts?tab=my",
      show: canCreate,
      description: "Manage your posts",
    },
    {
      icon: Calendar,
      label: "My Events",
      href: "/dashboard/events?tab=my",
      show: canCreate,
      description: "Manage your events",
    },
    {
      icon: BookOpen,
      label: "Study resources",
      href: "/dashboard/resources",
      show: true,
      description: "Notes and tools from the community",
    },
    {
      icon: HelpCircle,
      label: "Help desk",
      href: "/dashboard/queries",
      show: true,
      description: "Ask the alumni office",
    },
  ];

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Slide-out Menu */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 bg-card border-t border-border z-[60] md:hidden transition-transform duration-300 ease-in-out rounded-t-[28px]",
          isOpen ? "translate-y-0" : "translate-y-full"
        )}
        style={{ maxHeight: "85vh" }}
      >
        {/* Handle Bar */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 bg-border rounded-full" />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 pb-6" style={{ maxHeight: "calc(85vh - 60px)" }}>
          {/* Profile Actions */}
          <div className="py-4 border-b border-border space-y-2">
            {/* View Profile */}
            <PreloadLink
              to="/dashboard/profile"
              onClick={onClose}
              className="flex items-center gap-4 py-3 hover:bg-secondary -mx-2 px-2 rounded-2xl transition-colors group"
            >
              <UserAvatar
                src={profile.profile_picture}
                name={profile.user.name}
                size="lg"
                className="!h-14 !w-14 !text-[17px]"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-extrabold text-foreground truncate">
                  {profile.user.name}
                </h3>
                <p className="text-[13px] text-muted-foreground truncate">
                  {profile.user.email}
                </p>
                {profile.branch && profile.batch && (
                  <div className="flex items-center gap-2 mt-1 text-[12px] text-muted-foreground">
                    <span className="truncate">{profile.branch}</span>
                    <span>•</span>
                    <span>{profile.batch}</span>
                  </div>
                )}
              </div>
            </PreloadLink>
            
            {/* Edit Profile Button */}
            <PreloadLink
              to="/dashboard/update-profile"
              onClick={onClose}
              className="btn-gl w-full justify-start gap-3 px-4"
            >
              <Settings className="h-[18px] w-[18px] text-muted-foreground flex-shrink-0" />
              <span className="text-[14px] font-medium">Edit Profile</span>
            </PreloadLink>
          </div>

          {/* Menu Items */}
          <nav className="py-4 space-y-1">
            {menuItems.map((item) => {
              if (!item.show) return null;
              
              return (
                <PreloadLink
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 text-foreground hover:bg-secondary rounded-2xl transition-colors group"
                >
                  <item.icon className="h-[18px] w-[18px] text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-medium">{item.label}</div>
                    {item.description && (
                      <div className="text-[12px] text-muted-foreground">{item.description}</div>
                    )}
                  </div>
                </PreloadLink>
              );
            })}
            {isAlumni && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openContributionPopup();
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-foreground hover:bg-secondary rounded-2xl transition-colors group"
              >
                <Heart className="h-[18px] w-[18px] text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium">Contribute</div>
                  <div className="text-[12px] text-muted-foreground">Support NSUT</div>
                </div>
              </button>
            )}
          </nav>

          {/* Appearance */}
          <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-3">
            <span className="text-[14px] font-medium">Appearance</span>
            <ThemeToggle />
          </div>

          {/* Logout Button */}
          <div className="pt-3 border-t border-border">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-destructive hover:bg-destructive/10 rounded-2xl transition-colors group"
            >
              <LogOut className="h-[18px] w-[18px] flex-shrink-0" />
              <span className="text-[14px] font-medium">Log out</span>
            </button>
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-border text-center">
            <p className="text-[12px] text-muted-foreground">
              NSUT Alumni Association
            </p>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              Netaji Subhas University of Technology
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileMenu;
