import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Eye,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Glyph } from "@/components/dashboard/Glyph";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import api from "@/lib/api";
import { eventTypeLabel } from "@/constants/eventTypes";
import { EventRecord, formatEventWhen, isPastEvent } from "@/lib/events";
import { cn } from "@/lib/utils";

// The five buckets a hosted event can sit in. "completed" is derived from the
// date rather than stored — the model only tracks pending/approved/rejected.
type Bucket = "all" | "approved" | "pending" | "rejected" | "completed";

const FILTERS: { value: Bucket; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Live" },
  { value: "pending", label: "Awaiting approval" },
  { value: "rejected", label: "Changes needed" },
  { value: "completed", label: "Completed" },
];

const bucketOf = (event: EventRecord): Exclude<Bucket, "all"> => {
  if (event.status === "rejected") return "rejected";
  if (event.status === "pending") return "pending";
  return isPastEvent(event.event_date) ? "completed" : "approved";
};

// Status chip and the dot that sits beside each row.
const STATUS_PILL: Record<
  Exclude<Bucket, "all">,
  { label: string; className: string; dot: string }
> = {
  approved: {
    label: "Live",
    className: "bg-success-subtle text-success",
    dot: "bg-success",
  },
  pending: {
    label: "Awaiting approval",
    className: "bg-secondary text-foreground",
    dot: "bg-muted-foreground",
  },
  rejected: {
    label: "Changes needed",
    className: "bg-primary-subtle text-primary-subtle-foreground",
    dot: "bg-vermilion",
  },
  completed: {
    label: "Completed",
    className: "bg-secondary text-muted-foreground",
    dot: "bg-border",
  },
};

// The "My Events" half of the Events page: a host's own submissions, their
// approval state, and the actions available on each.
export const MyEventsPanel = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Bucket>("all");
  const [hostingAllowed, setHostingAllowed] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<EventRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyEvents = useCallback(async () => {
    try {
      const response = await api.get("/events/my/events");
      if (response.data.success) setEvents(response.data.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyEvents();

    api
      .get("/events/hosting-allowed")
      .then((res) => {
        if (res.data.success) setHostingAllowed(res.data.data.allowed);
      })
      .catch((error) => console.error("Error checking hosting status:", error));

    // Approval happens out of band, so poll for status changes while the
    // panel is open.
    const interval = setInterval(fetchMyEvents, 10000);
    return () => clearInterval(interval);
  }, [fetchMyEvents]);

  const visible =
    filter === "all" ? events : events.filter((e) => bucketOf(e) === filter);

  const counts = events.reduce<Record<string, number>>((acc, event) => {
    const bucket = bucketOf(event);
    acc[bucket] = (acc[bucket] || 0) + 1;
    return acc;
  }, {});

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await api.delete(`/events/delete/${deleteTarget._id}`);
      if (response.data.success) {
        toast.success("Event deleted");
        setDeleteTarget(null);
        fetchMyEvents();
      }
    } catch (error) {
      console.error("Failed to delete event:", error);
      toast.error("Failed to delete event");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter chips + host CTA */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-hide sm:mx-0 sm:px-0">
          {FILTERS.map(({ value, label }) => {
            const count = value === "all" ? events.length : counts[value] || 0;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className="chip shrink-0"
              >
                {label}
                {count > 0 && <span className="opacity-60">{count}</span>}
              </button>
            );
          })}
        </div>
        <span className="text-[13px] text-muted-foreground">
          The Alumni Cell reviews every event before it goes live
        </span>
      </div>

      {!hostingAllowed && (
        <div className="rounded-[18px] border border-warning/30 bg-warning-subtle p-4 text-[13px] text-foreground">
          Event hosting is temporarily disabled by administrators. You can still
          view or delete your events, but edits are paused too.
        </div>
      )}

      {/* Rows */}
      {visible.length === 0 ? (
        <EmptyState
          icon={
            <span className="mx-auto flex justify-center">
              <Glyph name="events" size={40} />
            </span>
          }
          title={filter === "all" ? "No events yet" : "Nothing in this bucket"}
          description={
            filter === "all"
              ? "You haven't hosted an event yet. Share a reunion, mixer, or webinar with the community."
              : "Try a different filter to see your other submissions."
          }
          action={
            filter === "all" && hostingAllowed ? (
              <Link to="/dashboard/host-event">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Host your first event
                </Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div>
          {visible.map((event) => {
            const bucket = bucketOf(event);
            const pill = STATUS_PILL[bucket];
            const needsAction = bucket === "rejected";
            // Pending events aren't publicly readable yet, so there is nothing
            // to link a detail page at.
            const canView = bucket !== "pending";
            const editPath = `/dashboard/events/${event._id}/edit`;

            return (
              <article
                key={event._id}
                className="flex items-start gap-3 border-b border-border py-4 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className={cn("mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full", pill.dot)}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="min-w-0 text-[15px] font-extrabold leading-snug [overflow-wrap:anywhere]">
                      {event.title}
                    </h3>
                    <span
                      className={cn(
                        "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[12px] font-bold",
                        pill.className
                      )}
                    >
                      {pill.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                    {[
                      eventTypeLabel(event.event_type),
                      formatEventWhen(event.event_date, event.event_time),
                      event.location,
                      event.max_participants
                        ? `Capacity ${event.max_participants}`
                        : null,
                      bucket === "approved" ? `${event.likes} upvotes` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {needsAction && (
                    <>
                      <p className="mt-2 rounded-xl bg-primary-subtle p-3 text-[13px] leading-snug text-primary-subtle-foreground">
                        <span className="font-bold">Feedback from the Alumni Cell: </span>
                        {event.rejection_reason ||
                          "No specific reason was provided. Please review your details and resubmit."}
                      </p>
                      {hostingAllowed && (
                        <button
                          type="button"
                          className="btn-ink mt-2.5"
                          onClick={() => navigate(editPath)}
                        >
                          Edit and resubmit
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Desktop: the actions inline */}
                <div className="hidden shrink-0 items-center gap-1.5 md:flex">
                  {!needsAction && canView && (
                    <button
                      type="button"
                      className="btn-gl"
                      onClick={() => navigate(`/dashboard/events/${event._id}`)}
                    >
                      View
                    </button>
                  )}
                  {!needsAction && hostingAllowed && (
                    <button
                      type="button"
                      className="btn-gl"
                      onClick={() => navigate(editPath)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete ${event.title}`}
                    onClick={() => setDeleteTarget(event)}
                    className="btn-gl btn-icon text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Phone: the same actions behind a ⋯ menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`Actions for ${event.title}`}
                    className="-mr-1.5 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary data-[state=open]:bg-secondary md:hidden"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1.5">
                    {canView && (
                      <DropdownMenuItem
                        className="gap-2.5 rounded-xl py-2.5"
                        onSelect={() => navigate(`/dashboard/events/${event._id}`)}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </DropdownMenuItem>
                    )}
                    {hostingAllowed && (
                      <DropdownMenuItem
                        className="gap-2.5 rounded-xl py-2.5"
                        onSelect={() => navigate(editPath)}
                      >
                        <Pencil className="h-4 w-4" />
                        {needsAction ? "Edit and resubmit" : "Edit"}
                      </DropdownMenuItem>
                    )}
                    {(canView || hostingAllowed) && <DropdownMenuSeparator />}
                    <DropdownMenuItem
                      className="gap-2.5 rounded-xl py-2.5 text-destructive focus:text-destructive"
                      onSelect={() => setDeleteTarget(event)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete event</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete “{deleteTarget?.title}”? This cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex gap-3">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
              className="flex-1"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
