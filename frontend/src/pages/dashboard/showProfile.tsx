import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil, PenLine } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canCreatePosts } from "@/lib/permissions";
import { useProfile } from "@/context/ProfileContext";
import ProfileView from "@/components/profile/ProfileView";
import MyPostsPanel from "@/components/posts/MyPostsPanel";

const ShowProfile = () => {
  const navigate = useNavigate();
  const { profile, isLoading } = useProfile();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-24">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-body-md text-muted-foreground">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center py-24">
        <div className="dash-card p-6 text-center max-w-md">
          <p className="text-body-md text-muted-foreground mb-4">
            Profile not found
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProfileView
      profile={profile}
      isOwn
      backLabel="Back to Dashboard"
      onBack={() => navigate("/dashboard")}
      heading={{
        title: "My Profile",
        subtitle: "This is how your profile appears to the rest of the network.",
      }}
      actions={
        <Button
          onClick={() => navigate("/dashboard/update-profile")}
          className="btn-gl"
        >
          <Pencil className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      }
      bioFallback={
        <button
          type="button"
          onClick={() => navigate("/dashboard/update-profile")}
          className="w-full rounded-[18px] bg-[var(--g-soft)] p-5 text-left hover:bg-[var(--g-tonal)] transition-colors group"
        >
          <h3 className="dash-h2 mb-1 flex items-center gap-2">
            <PenLine className="h-[18px] w-[18px] text-muted-foreground" />
            Add an About section
          </h3>
          <p className="text-[13px] text-muted-foreground">
            A short summary of your work and interests helps others decide to
            reach out.{" "}
            <span className="text-foreground font-semibold group-hover:underline">
              Write one now
            </span>
          </p>
        </button>
      }
    >
      {/* My Posts lives on the profile only on mobile — desktop has its own page. */}
      {canCreatePosts(user?.role) && (
        <div className="md:hidden pt-4 border-t border-border">
          <MyPostsPanel embedded />
        </div>
      )}
    </ProfileView>
  );
};

export default ShowProfile;
