import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/UserAvatar";
import { useAuth } from "@/context/AuthContext";
import { useConversations } from "@/hooks/useConversations";
import api from "@/lib/api";
import { apiErrorMessage, cn } from "@/lib/utils";
import { Glyph } from "@/components/dashboard/Glyph";

const HAIRLINE = "border-b border-[var(--g-hair)]";

const classLine = (u: any) => {
  const bits = [
    [u.branch, u.batch && `’${String(u.batch).slice(-2)}`].filter(Boolean).join(" "),
    u.current_role && u.current_company
      ? `${u.current_role} at ${u.current_company}`
      : u.current_role || u.current_company,
  ].filter(Boolean);
  if (bits.length) return bits.join(" · ");
  if (u.role) return String(u.role).charAt(0).toUpperCase() + String(u.role).slice(1);
  return u.email ?? "";
};

// The "My Connections" half of the Directory page: the viewer's own network
// (accepted / received / sent), rebuilt light-themed to replace the old
// standalone /dashboard/connections page.
export const MyConnectionsPanel = ({ view }: { view: "my" | "requests" }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { createConversation } = useConversations();

  const [sort, setSort] = useState<"recent" | "name">("recent");
  const [showBlocked, setShowBlocked] = useState(false);
  const [search, setSearch] = useState("");
  const [actioningId, setActioningId] = useState<string | null>(null);

  const { data: connected = [], isLoading: loadingConnected } = useQuery({
    queryKey: ["connections", user?.id, "accepted"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await api.get("/chat/connections?status=accepted");
      return data.data ?? [];
    },
  });

  const { data: received = [], isLoading: loadingReceived } = useQuery({
    queryKey: ["connections", user?.id, "received"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await api.get("/chat/connections/pending");
      return data.data ?? [];
    },
  });

  const { data: sent = [], isLoading: loadingSent } = useQuery({
    queryKey: ["connections", user?.id, "sent"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await api.get("/chat/connections/sent");
      return data.data ?? [];
    },
  });

  const { data: blocked = [], isLoading: loadingBlocked } = useQuery({
    queryKey: ["connections", user?.id, "blocked"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await api.get("/chat/connections?status=blocked");
      return data.data ?? [];
    },
  });

  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: ["connections"] });

  const handleMessage = async (recipientId: string) => {
    try {
      const conversation = await createConversation.mutateAsync(recipientId);
      navigate("/dashboard/chat", { state: { conversation } });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to start conversation"));
    }
  };

  const handleRemove = async (connectionId: string) => {
    setActioningId(connectionId);
    try {
      await api.delete(`/chat/connections/${connectionId}`);
      toast.success("Connection removed");
      invalidateAll();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to remove connection"));
    } finally {
      setActioningId(null);
    }
  };

  const respond = async (connectionId: string, action: "accept" | "reject") => {
    setActioningId(connectionId);
    try {
      await api.post("/chat/connections/respond", { connectionId, action });
      toast.success(action === "accept" ? "Request accepted" : "Request declined");
      invalidateAll();
    } catch (error) {
      toast.error(apiErrorMessage(error, `Failed to ${action} request`));
    } finally {
      setActioningId(null);
    }
  };

  const cancel = async (recipientId: string) => {
    setActioningId(recipientId);
    try {
      await api.delete(`/chat/connections/cancel/${recipientId}`);
      toast.success("Request canceled");
      invalidateAll();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to cancel request"));
    } finally {
      setActioningId(null);
    }
  };

  const handleUnblock = async (targetUserId: string) => {
    setActioningId(targetUserId);
    try {
      await api.post("/chat/connections/unblock-user", { userId: targetUserId });
      toast.success("User unblocked");
      invalidateAll();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to unblock user"));
    } finally {
      setActioningId(null);
    }
  };

  const handleBlock = async (targetUserId: string) => {
    setActioningId(targetUserId);
    try {
      await api.post("/chat/connections/block-user", { userId: targetUserId });
      toast.success("User blocked");
      invalidateAll();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to block user"));
    } finally {
      setActioningId(null);
    }
  };

  const other = (c: any) => (c.requester?._id === user?.id ? c.recipient : c.requester);

  const connections = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = (showBlocked
      ? blocked.filter((c: any) => c.blockedBy === user?.id)
      : connected
    )
      .map((c: any) => ({ ...c, otherUser: other(c) }))
      .filter((c: any) => c.otherUser?._id)
      .filter((c: any) => !term || c.otherUser.name?.toLowerCase().includes(term));
    if (sort === "name") {
      list.sort((a: any, b: any) => (a.otherUser.name ?? "").localeCompare(b.otherUser.name ?? ""));
    } else {
      list.sort(
        (a: any, b: any) =>
          new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
          new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
      );
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, blocked, search, sort, showBlocked, user?.id]);

  const blockedCount = blocked.filter((c: any) => c.blockedBy === user?.id).length;

  // `stack`: on phones the actions drop to their own row under the name
  // (request rows have two text buttons, which would squeeze the name).
  const Person = ({ u, sub, children, stack = false }: { u: any; sub: string; children: React.ReactNode; stack?: boolean }) => (
    <div className={cn("flex items-center gap-3", stack && "max-sm:flex-wrap")}>
      <button
        type="button"
        onClick={() => navigate(`/dashboard/alumni/${u._id}`)}
        className="shrink-0"
        aria-label={`View ${u.name}`}
      >
        <UserAvatar
          src={u.profilePicture || u.profile_picture}
          name={u.name}
          className="!h-11 !w-11 !text-[14px]"
        />
      </button>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => navigate(`/dashboard/alumni/${u._id}`)}
          className="block max-w-full truncate text-left text-[15px] font-extrabold text-foreground hover:underline"
        >
          {u.name}
        </button>
        {sub && <p className="truncate text-[13px] text-muted-foreground">{sub}</p>}
      </div>
      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          stack && "max-sm:w-full max-sm:pl-14 max-sm:[&>*]:flex-1"
        )}
      >
        {children}
      </div>
    </div>
  );

  const Empty = ({ text }: { text: string }) => (
    <div className="flex items-center gap-3 py-4 text-[13.5px] text-muted-foreground">
      <Glyph name="network" size={32} />
      {text}
    </div>
  );

  const Spinner = () => (
    <div className="flex justify-center py-20">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );

  if (view === "requests") {
    const timeAgo = (c: any) =>
      c.createdAt && !Number.isNaN(new Date(c.createdAt).getTime())
        ? formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })
        : "";
    return (
      <div className="grid items-start gap-8 xl:grid-cols-2 xl:gap-10">
        <section className="min-w-0">
          <h2 className="dash-h2 mb-1">
            Received <span className="font-semibold text-muted-foreground">{received.length}</span>
          </h2>
          {loadingReceived ? (
            <Spinner />
          ) : received.filter((c: any) => c.requester?._id).length === 0 ? (
            <Empty text="No pending requests. You're all caught up." />
          ) : (
            <div className="flex flex-col">
              {received
                .filter((c: any) => c.requester?._id)
                .map((c: any) => {
                  const note = c.requestMessage || c.message;
                  return (
                    <div key={c._id} className={cn(HAIRLINE, "py-3.5")}>
                      <Person stack u={c.requester} sub={[classLine(c.requester), timeAgo(c)].filter(Boolean).join(" · ")}>
                        <button
                          type="button"
                          disabled={actioningId === c._id}
                          onClick={() => respond(c._id, "reject")}
                          className="btn-gl"
                        >
                          Ignore
                        </button>
                        <button
                          type="button"
                          disabled={actioningId === c._id}
                          onClick={() => respond(c._id, "accept")}
                          className="btn-ink"
                        >
                          Accept
                        </button>
                      </Person>
                      {note && (
                        <p className="mt-2.5 rounded-xl bg-[var(--g-field)] sm:ml-14 px-3 py-2 text-[13px] text-foreground">
                          {note}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="dash-h2 mb-1">
            Sent <span className="font-semibold text-muted-foreground">{sent.length}</span>
          </h2>
          {loadingSent ? (
            <Spinner />
          ) : sent.filter((c: any) => c.recipient?._id).length === 0 ? (
            <Empty text="Requests you send show up here until they're accepted." />
          ) : (
            <div className="flex flex-col">
              {sent
                .filter((c: any) => c.recipient?._id)
                .map((c: any) => (
                  <div key={c._id} className={cn(HAIRLINE, "py-3.5")}>
                    <Person u={c.recipient} sub={[classLine(c.recipient), timeAgo(c)].filter(Boolean).join(" · ")}>
                      <button
                        type="button"
                        disabled={actioningId === c.recipient._id}
                        onClick={() => cancel(c.recipient._id)}
                        className="btn-gl"
                      >
                        Withdraw
                      </button>
                    </Person>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  const loading = showBlocked ? loadingBlocked : loadingConnected;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="field-soft h-10 w-full sm:w-72">
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">Search your connections</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your connections"
            className="text-[13.5px]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <button
          type="button"
          className="chip"
          onClick={() => setSort((s) => (s === "recent" ? "name" : "recent"))}
          aria-label="Toggle sort order"
        >
          Sort: {sort === "recent" ? "Recent" : "Name"}
        </button>
        {blockedCount > 0 && (
          <button
            type="button"
            className="chip ml-auto"
            aria-pressed={showBlocked}
            onClick={() => setShowBlocked((v) => !v)}
          >
            Blocked ({blockedCount})
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : connections.length === 0 ? (
        <Empty
          text={
            search
              ? "No matches. Try a different name."
              : showBlocked
                ? "No blocked users."
                : "No connections yet. Browse Discover to start connecting."
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-x-6">
          {connections.map((row: any) => (
            <div key={row._id} className={cn(HAIRLINE, "py-3.5")}>
              <Person u={row.otherUser} sub={classLine(row.otherUser)}>
                {showBlocked ? (
                  <button
                    type="button"
                    disabled={actioningId === row.otherUser._id}
                    onClick={() => handleUnblock(row.otherUser._id)}
                    className="btn-gl"
                  >
                    Unblock
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleMessage(row.otherUser._id)}
                      className="btn-gl btn-icon"
                      aria-label={`Message ${row.otherUser.name}`}
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="btn-gl btn-icon"
                          aria-label={`More options for ${row.otherUser.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/dashboard/alumni/${row.otherUser._id}`)}>
                          View profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={actioningId === row._id}
                          onClick={() => handleRemove(row._id)}
                        >
                          Remove connection
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleBlock(row.otherUser._id)}
                        >
                          Block
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </Person>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyConnectionsPanel;
