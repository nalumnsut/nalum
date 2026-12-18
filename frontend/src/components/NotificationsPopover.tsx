import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, CheckCheck, ExternalLink, Loader2, MoreHorizontal, Trash2, UserCheck, UserX, X } from "lucide-react";
import CenterSheet from "@/components/dashboard/CenterSheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import api from "@/lib/api";
import UserAvatar from "@/components/UserAvatar";
import Glyph from "@/components/dashboard/Glyph";
import { toast } from "sonner";
import { useNotifications } from "@/context/NotificationContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { NotificationGroups, NotificationEmpty } from "./NotificationList";
import { useSocket } from "@/hooks/useSocket";

interface ConnectionRequest {
  _id: string;
  requester: {
    _id: string;
    name: string;
    email: string;
    profilePicture?: string;
    role?: string;
  };
  recipient: {
    _id: string;
    name: string;
    email: string;
    profilePicture?: string;
  };
  status: string;
  requestMessage?: string;
  createdAt: string;
  requesterProfile?: {
    batch?: string;
    branch?: string;
    campus?: string;
    department?: string;
    profile_picture?: string;
  };
  recipientProfile?: {
    batch?: string;
    branch?: string;
    campus?: string;
    department?: string;
    profile_picture?: string;
  };
}

const NotificationsPopover = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"all" | "unread" | "requests">("all");

  // Connection requests state
  const [receivedRequests, setReceivedRequests] = useState<ConnectionRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<ConnectionRequest[]>([]);
  const [isLoadingReceived, setIsLoadingReceived] = useState(false);
  const [isLoadingSent, setIsLoadingSent] = useState(false);

  // General notifications
  const { notifications, unreadCount, loading, fetchNotifications, clearAllNotifications, markAllAsRead } = useNotifications();
  const { isSupported, permission, subscribe } = usePushNotifications();
  const [showPushPrompt, setShowPushPrompt] = useState(false);

  const handleClearAll = async () => {
    try {
      await clearAllNotifications();
      toast.success("All notifications cleared");
    } catch (error) {
      toast.error("Failed to clear notifications");
    }
  };

  // Fetch received connection requests
  const fetchReceivedRequests = useCallback(async () => {
    setIsLoadingReceived(true);
    try {
      const { data } = await api.get("/chat/connections/pending");
      setReceivedRequests(data?.data || []);
    } catch (error) {
      console.error("Failed to load received requests:", error);
    } finally {
      setIsLoadingReceived(false);
    }
  }, []);

  // Fetch sent connection requests
  const fetchSentRequests = useCallback(async () => {
    setIsLoadingSent(true);
    try {
      const { data } = await api.get("/chat/connections/sent");
      setSentRequests(data?.data || []);
    } catch (error) {
      console.error("Failed to load sent requests:", error);
    } finally {
      setIsLoadingSent(false);
    }
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleCancelled = ({ connectionId }: { connectionId?: string }) => {
      setReceivedRequests(current => current.filter(request => request._id !== connectionId));
      setSentRequests(current => current.filter(request => request._id !== connectionId));
    };
    socket.on("connection:cancelled", handleCancelled);
    return () => {
      socket.off("connection:cancelled", handleCancelled);
    };
  }, [socket]);
  useEffect(() => {
    if (isOpen) {
      fetchReceivedRequests();
      fetchSentRequests();
      fetchNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (isSupported() && permission === 'default') {
      setShowPushPrompt(true);
    } else {
      setShowPushPrompt(false);
    }
  }, [permission, isSupported]);

  const handleEnablePush = async () => {
    const success = await subscribe();
    if (success) {
      toast.success('Push notifications enabled!');
      setShowPushPrompt(false);
    } else {
      toast.error('Failed to enable push notifications');
    }
  };

  const handleAccept = async (connectionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.post("/chat/connections/respond", {
        connectionId,
        action: "accept",
      });
      toast.success("Connection request accepted!");
      fetchReceivedRequests();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Failed to accept request");
    }
  };

  const handleReject = async (connectionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.post("/chat/connections/respond", {
        connectionId,
        action: "reject",
      });
      toast.success("Connection request rejected");
      fetchReceivedRequests();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Failed to reject request");
    }
  };

  const handleCancelRequest = async (recipientId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/chat/connections/cancel/${recipientId}`);
      toast.success("Connection request cancelled");
      fetchSentRequests();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Failed to cancel request");
    }
  };

  const totalUnread = unreadCount + receivedRequests.length;

  // Keep only the latest message notification per sender
  const deduped = (() => {
    const acc = new Map<string, (typeof notifications)[number]>();
    for (const n of notifications) {
      if (n.type === 'new_message' && n.sender?._id) {
        const key = `${n.type}_${n.sender._id}`;
        const ex = acc.get(key);
        if (!ex || new Date(n.createdAt) > new Date(ex.createdAt)) acc.set(key, n);
      } else acc.set(n.id, n);
    }
    return Array.from(acc.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  })();
  const shown = view === "unread" ? deduped.filter((n) => !n.read) : deduped;

  const RequestRow = ({ request, sent }: { request: ConnectionRequest; sent?: boolean }) => {
    const person = sent ? request.recipient : request.requester;
    const prof = sent ? request.recipientProfile : request.requesterProfile;
    const sub = prof?.branch || prof?.department ? [prof?.branch || prof?.department, prof?.batch].filter(Boolean).join(" · ") : "";
    return (
      <div
        className="cursor-pointer rounded-2xl px-3 py-2.5 transition-colors hover:bg-[var(--g-soft)]"
        onClick={() => {
          navigate(sent ? `/dashboard/profile/${person._id}` : `/dashboard/alumni/${person._id}`);
          setIsOpen(false);
        }}
      >
        <div className="flex gap-3">
          <UserAvatar name={person.name} src={prof?.profile_picture} className="!h-10 !w-10 !text-[13px]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-bold text-foreground">{person.name}</p>
            {sub && <p className="truncate text-[12px] text-muted-foreground">{sub}</p>}
            {!sent && request.requestMessage && (
              <p className="mt-1 line-clamp-2 break-words text-[12.5px] text-muted-foreground">"{request.requestMessage}"</p>
            )}
            <div className="mt-2 flex gap-2">
              {sent ? (
                <button onClick={(e) => handleCancelRequest(request.recipient._id, e)} className="btn-gl h-8 px-3 text-[12.5px]">
                  <UserX className="mr-1 h-3.5 w-3.5" />Cancel request
                </button>
              ) : (
                <>
                  <button onClick={(e) => handleAccept(request._id, e)} className="btn-ink h-8 px-3 text-[12.5px]">
                    <UserCheck className="mr-1 h-3.5 w-3.5" />Accept
                  </button>
                  <button onClick={(e) => handleReject(request._id, e)} className="btn-gl h-8 px-3 text-[12.5px]">Ignore</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const bodyLoading = (
    <div className="flex h-32 items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="relative flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-card shadow-[0_0_0_1px_var(--g-line)] transition-shadow hover:shadow-[0_0_0_1px_var(--g-line-strong)]"
        aria-label={totalUnread > 0 ? `Notifications, ${totalUnread} new` : "Notifications"}
        aria-haspopup="dialog"
      >
        <Glyph name="bell" active={totalUnread > 0} size={22} />
        {totalUnread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-vermilion px-1 text-[10.5px] font-bold text-white ring-2 ring-[hsl(var(--background))]">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
      </button>

      <CenterSheet
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Notifications"
        className="h-[min(620px,calc(100dvh-2rem))]"
      >
        {/* Header: title, then the actions as real buttons */}
        <div className="flex shrink-0 items-center gap-2 px-5 pb-3 pt-4">
          <h2 className="min-w-0 flex-1 text-[19px] font-extrabold tracking-[-0.02em] text-foreground">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 align-middle text-[13px] font-bold text-vermilion">{unreadCount} new</span>
            )}
          </h2>
          {unreadCount > 0 && view !== "requests" && (
            <button type="button" onClick={markAllAsRead} className="btn-gl !h-8 !px-3 !text-[12.5px]">
              <CheckCheck className="h-3.5 w-3.5" />
              <span className="max-sm:sr-only">Mark all read</span>
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="btn-gl btn-icon !h-8 !w-8" aria-label="More notification options">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="z-[60] w-52 rounded-2xl p-1.5">
              <DropdownMenuItem
                className="gap-2 rounded-xl"
                onSelect={() => {
                  setIsOpen(false);
                  navigate("/dashboard/notifications");
                }}
              >
                <ExternalLink className="h-4 w-4" /> Open full page
              </DropdownMenuItem>
              {showPushPrompt && (
                <DropdownMenuItem className="gap-2 rounded-xl" onSelect={handleEnablePush}>
                  <BellRing className="h-4 w-4" /> Turn on push alerts
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="gap-2 rounded-xl text-destructive focus:text-destructive"
                disabled={notifications.length === 0}
                onSelect={handleClearAll}
              >
                <Trash2 className="h-4 w-4" /> Clear all
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="btn-gl btn-icon !h-8 !w-8"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="shrink-0 px-5 pb-3">
          <div className="segmented" role="tablist">
            <button type="button" role="tab" aria-selected={view === "all"} onClick={() => setView("all")}>All</button>
            <button type="button" role="tab" aria-selected={view === "unread"} onClick={() => setView("unread")}>
              Unread{unreadCount > 0 ? ` ${unreadCount}` : ""}
            </button>
            <button type="button" role="tab" aria-selected={view === "requests"} onClick={() => setView("requests")}>
              Requests{receivedRequests.length > 0 ? ` ${receivedRequests.length}` : ""}
            </button>
          </div>
        </div>

        {showPushPrompt && view !== "requests" && (
          <div className="mx-5 mb-3 flex shrink-0 items-center gap-3 rounded-2xl bg-[var(--g-soft)] px-3.5 py-2.5">
            <BellRing className="h-4 w-4 shrink-0 text-muted-foreground" />
            <p className="min-w-0 flex-1 text-[12.5px] text-foreground">Get an alert when something needs you.</p>
            <button className="btn-ink !h-8 !px-3 !text-[12.5px]" onClick={handleEnablePush}>Turn on</button>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto border-t border-[var(--g-hair)]">
          {view === "requests" ? (
            isLoadingReceived || isLoadingSent ? (
              bodyLoading
            ) : receivedRequests.length === 0 && sentRequests.length === 0 ? (
              <NotificationEmpty />
            ) : (
              <div className="px-2 pb-2">
                {receivedRequests.length > 0 && (
                  <section className="pt-3">
                    <h4 className="dash-label px-3 pb-1">Received</h4>
                    {receivedRequests.map((r) => <RequestRow key={r._id} request={r} />)}
                  </section>
                )}
                {sentRequests.length > 0 && (
                  <section className="pt-3">
                    <h4 className="dash-label px-3 pb-1">Sent</h4>
                    {sentRequests.map((r) => <RequestRow key={r._id} request={r} sent />)}
                  </section>
                )}
              </div>
            )
          ) : loading ? (
            bodyLoading
          ) : shown.length === 0 ? (
            <NotificationEmpty unreadOnly={view === "unread"} />
          ) : (
            <NotificationGroups items={shown} onClose={() => setIsOpen(false)} />
          )}
        </div>
      </CenterSheet>
    </>
  );
};

export default NotificationsPopover;
