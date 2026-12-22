import { useApplyDashboardTheme } from "@/hooks/useDashboardTheme";
import { Outlet, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { ProfileProvider, useProfile } from "@/context/ProfileContext";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import PushPrompt from "@/components/PushPrompt";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { GlyphDefs } from "@/components/dashboard/Glyph";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Suspense, useCallback, useEffect, useState } from "react";

import { useChatContext } from "@/context/ChatContext";
import { useConversations } from "@/hooks/useConversations";
import { useLocationGuard } from "@/hooks/useLocationGuard";
import { ContributionPopup } from "@/components/ContributionPopup";
import { ContributionPopupProvider } from "@/context/ContributionPopupContext";

const DashboardContent = () => {
  const location = useLocation();

  const isChatPage = location.pathname.startsWith("/dashboard/chat");
  // An open conversation goes full-screen on phones (its own back header and
  // composer), so the app header and tab bar step aside.
  const isChatThread = /^\/dashboard\/chat\/[^/]+/.test(location.pathname);
  const { user } = useAuth();
  const { socket } = useChatContext();
  const queryClient = useQueryClient();
  const { conversations } = useConversations();
  const unreadMessageCount = conversations.reduce(
    (acc: number, conv: { unreadCount?: number }) => acc + (conv.unreadCount || 0),
    0,
  );

  // Enforce profile completion and location
  useLocationGuard();

  // The Graphite tokens are scoped to <html> while the dashboard is mounted,
  // so portalled popovers and dialogs pick them up and public pages don't.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("theme-graphite");
    return () => root.classList.remove("theme-graphite");
  }, []);
  useApplyDashboardTheme();

  const { data: pendingRequests = [] } = useQuery({
    queryKey: ["connections", user?.id, "received"],
    queryFn: async () => {
      const { data } = await api.get("/chat/connections/pending");
      return data.data ?? [];
    },
  });

  useEffect(() => {
    if (!socket) return;
    const handleConnectionRequest = () => {
      queryClient.invalidateQueries({ queryKey: ["connections", user?.id, "received"] });
    };
    socket.on("connection_request", handleConnectionRequest);
    return () => {
      socket.off("connection_request", handleConnectionRequest);
    };
  }, [socket, queryClient, user?.id]);

  const hasPendingRequests = pendingRequests.length > 0;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground md:gap-3 md:pl-3 md:pt-3">
      <GlyphDefs />

      {/* Phone navigation — kept on the chat page too, so Messages doesn't
          strand phone users; the chat panel gets bottom padding below. */}
      {!isChatThread && (
        <MobileTabBar
          unreadMessages={unreadMessageCount}
          pendingRequests={pendingRequests.length}
        />
      )}

      {/* Desktop sidebar sits straight on the ground colour */}
      <div className="hidden h-full shrink-0 md:block">
        <Sidebar />
      </div>

      {/* Main content: one white sheet beside the sidebar */}
      <main
        className={cn(
          "z-10 flex h-full min-w-0 flex-1 flex-col bg-card scrollbar-hide md:rounded-tl-sheet md:dash-sheet",
          isChatPage ? "overflow-hidden" : "overflow-y-auto",
        )}
      >
        {/* Phone-only top row (brand, search, notifications). On desktop the
            sidebar carries all of that and pages own their headings. */}
        {!isChatThread && <Header />}
        <div
          className={cn(
            // `w-full` is load-bearing: `main` is a column flex container, and a
            // flex item with auto cross-axis margins (mx-auto) opts out of
            // `align-self: stretch`, so without it the page width would track
            // whatever the content happens to measure.
            "relative mx-auto flex min-h-full w-full flex-col",
            isChatPage
              ? cn("min-h-0 max-w-full flex-1 px-0 pt-0 md:pb-0", isChatThread ? "pb-0" : "pb-[100px]")
                : "max-w-[1240px] shrink-0 px-4 pb-40 pt-2 md:px-8 md:pb-10 md:pt-7",
          )}
        >
          <Suspense
            fallback={<div className="p-8 text-muted-foreground">Loading page...</div>}
          >
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
};

const DashboardLayout = () => {
  const [popupOpenRequest, setPopupOpenRequest] = useState(0);
  const openContributionPopup = useCallback(() => {
    setPopupOpenRequest((request) => request + 1);
  }, []);

  return (
    // `reducedMotion="user"` is the single opt-out for every animation under
    // /dashboard: when the OS asks for reduced motion, framer drops transforms
    // and keeps opacity, so nothing individual components do needs to check.
    <MotionConfig reducedMotion="user">
      <ContributionPopupProvider onOpen={openContributionPopup}>
        <ProfileProvider>
          <DashboardContent />
          <PWAInstallPrompt />
          <PushPrompt />
          <ContributionPopup openRequest={popupOpenRequest} />
        </ProfileProvider>
      </ContributionPopupProvider>
    </MotionConfig>
  );
};

export default DashboardLayout;
