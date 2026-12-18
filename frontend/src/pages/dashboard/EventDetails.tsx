import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Calendar,
  MapPin,
  Users,
  Mail,
  Phone,
  Globe,
  ThumbsUp,
  Share2,
  Link2,
  CalendarPlus,
  ChevronRight,
  ArrowUpRight,
  Loader2,
  ArrowLeft,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Glyph } from "@/components/dashboard/Glyph";
import api from "@/lib/api";
import { BASE_URL } from "@/lib/constants";
import { eventTypeLabel } from "@/constants/eventTypes";
import {
  EventRecord,
  formatEventDateLong,
  formatEventTime,
  ensureUrlProtocol,
  mapsUrl,
  isPastEvent,
  isOnlineLocation,
  linkInLocation,
  googleCalendarUrl,
  eventTiming,
  EVENT_TYPE_GLYPH,
} from "@/lib/events";
import { cn } from "@/lib/utils";
import StickyRail from "@/components/dashboard/StickyRail";
import { FadeIn } from "@/components/ui/motion";
import { HostBlock, TimingChip } from "@/components/events/EventBits";

const Fact = ({
  icon: Icon,
  title,
  note,
  action,
}: {
  icon: typeof Calendar;
  title: string;
  note?: React.ReactNode;
  action?: React.ReactNode;
}) => (
  <div className="flex items-start gap-3 border-t border-border py-3 text-[14px] first:border-t-0 first:pt-0">
    <Icon className="mt-0.5 h-[17px] w-[17px] shrink-0 text-muted-foreground" />
    <div className="min-w-0 flex-1">
      <div className="font-bold">{title}</div>
      {note && <div className="mt-0.5 text-[13px] text-muted-foreground">{note}</div>}
      {/* Actions sit under the text, so a long date never wraps beside them. */}
      {action && <div className="mt-1.5">{action}</div>}
    </div>
  </div>
);


export default function EventDetails() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!eventId) return;

    setLoading(true);
    setNotFound(false);

    api
      .get(`/events/${eventId}`)
      .then((res) => {
        if (res.data.success) setEvent(res.data.data);
        else setNotFound(true);
      })
      .catch((error) => {
        console.error("Error fetching event:", error);
        setNotFound(true);
      })
      .finally(() => setLoading(false));

    api
      .get("/events/my/liked")
      .then((res) => {
        if (res.data.success)
          setLiked((res.data.data as string[]).includes(eventId));
      })
      .catch((error) => console.error("Error fetching liked events:", error));
  }, [eventId]);

  const handleToggleLike = async () => {
    if (!event) return;
    try {
      const response = await api.post(`/events/${event._id}/like`);
      if (!response.data.success) return;
      setLiked(response.data.liked);
      setEvent((prev) => (prev ? { ...prev, likes: response.data.likes } : prev));
    } catch (error) {
      console.error("Error liking event:", error);
      toast.error("Failed to upvote event");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const handleShare = async () => {
    if (!event) return;
    // navigator.share is absent on most desktop browsers — fall back to copy.
    if (!navigator.share) return handleCopyLink();
    try {
      await navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href,
      });
    } catch {
      // User dismissed the sheet; nothing to report.
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (notFound || !event) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <EmptyState
          icon={
            <span className="mx-auto flex justify-center">
              <Glyph name="events" size={40} />
            </span>
          }
          title="Event not found"
          description="This event may have been removed or is no longer available."
          action={
            <Button onClick={() => navigate("/dashboard/events")} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Events
            </Button>
          }
        />
      </div>
    );
  }

  const past = isPastEvent(event.event_date);
  const contact = event.contact_info;
  const hasContact = !!(contact?.email || contact?.phone || contact?.website);

  const online = isOnlineLocation(event.location);
  const joinLink = linkInLocation(event.location);
  const calendarUrl = googleCalendarUrl(event);
  const timing = eventTiming(event);
  const d = new Date(event.event_date);
  const dateOk = !isNaN(d.getTime());

  return (
    <div className="animate-in fade-in text-foreground duration-300">
      <div className="pb-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1 text-[13px] text-muted-foreground"
        >
          <Link to="/dashboard/events" className="shrink-0 hover:underline">
            Events
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 line-clamp-1 break-words text-foreground">
            {event.title}
          </span>
        </nav>

        {/* Cover: only when the host uploaded one. */}
        {event.image_url && (
          <FadeIn className="relative aspect-[3/1] max-h-72 w-full overflow-hidden rounded-[22px] bg-secondary">
            <img
              src={`${BASE_URL}${event.image_url}`}
              alt={event.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </FadeIn>
        )}

        <div className={cn("grid", event.image_url ? "mt-5" : "mt-1", " grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8")}>
          {/* Main column */}
          <div className="min-w-0">
            <FadeIn className="flex items-start gap-4">
              {dateOk && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "flex h-[84px] w-[84px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[20px] leading-none max-sm:h-16 max-sm:w-16 max-sm:rounded-[16px]",
                    past ? "tile-gl" : "tile-ink",
                  )}
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] opacity-70">
                    {d.toLocaleString("en-US", { month: "short" })}
                  </span>
                  <span className="text-[28px] font-extrabold tracking-tight max-sm:text-[22px]">
                    {d.getDate()}
                  </span>
                  <span className="text-[11px] font-semibold opacity-70">
                    {d.toLocaleString("en-US", { weekday: "short" })}
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag">
                    <Glyph name={EVENT_TYPE_GLYPH[event.event_type] ?? "events"} size={13} />
                    {eventTypeLabel(event.event_type)}
                  </span>
                  <TimingChip timing={timing} />
                </div>
                <h1 className="dash-h1 mt-2 break-words">{event.title}</h1>
                {past && (
                  <p className="dash-sub mt-1">This event has already taken place.</p>
                )}
              </div>
            </FadeIn>

            <div className="mt-4 flex flex-wrap gap-2">
              {event.registration_link && !past && (
                <a
                  href={ensureUrlProtocol(event.registration_link)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ink gap-1.5"
                >
                  Register
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                aria-pressed={liked}
                aria-label={liked ? "Remove upvote" : "Upvote this event"}
                onClick={handleToggleLike}
                className="btn-gl gap-1.5"
              >
                <ThumbsUp className={cn("h-4 w-4", liked && "fill-current")} />
                {event.likes}
              </button>
              <button
                type="button"
                aria-label="Share event"
                onClick={handleShare}
                className="btn-gl btn-icon"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Copy event link"
                onClick={handleCopyLink}
                className="btn-gl btn-icon"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>

            {(event.created_by || event.creator_name) && (
              <div className="dash-card mt-5 p-4">
                <HostBlock
                  userId={event.created_by}
                  name={event.creator_name}
                  action={
                    event.created_by ? (
                      <Link
                        to={`/dashboard/alumni/${event.created_by}`}
                        className="btn-gl max-sm:hidden"
                      >
                        View profile
                      </Link>
                    ) : undefined
                  }
                />
              </div>
            )}

            <h2 className="dash-label mt-6">About</h2>
            <p className="mt-2 whitespace-pre-line break-words text-[14px] leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </div>

          {/* Details aside */}
          <StickyRail aria-label="Event details" className="space-y-4">
            <div className="dash-card p-5">
              <Fact
                icon={Calendar}
                title={formatEventDateLong(event.event_date)}
                note={event.event_time ? formatEventTime(event.event_time) : undefined}
                action={
                  calendarUrl ? (
                    <a
                      href={calendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold hover:underline"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Add to Google Calendar
                    </a>
                  ) : undefined
                }
              />
              <Fact
                icon={online ? Video : MapPin}
                title={event.location}
                note={
                  online ? (
                    joinLink ? (
                      <a
                        href={joinLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-foreground hover:underline"
                      >
                        Open meeting link
                      </a>
                    ) : (
                      "Online · the link is shared by the host"
                    )
                  ) : (
                    <a
                      href={mapsUrl(event.location)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-foreground hover:underline"
                    >
                      View map
                    </a>
                  )
                }
              />
              {event.max_participants ? (
                <Fact
                  icon={Users}
                  title={`${event.max_participants} seats`}
                  note="Maximum participants"
                />
              ) : null}
            </div>

            {hasContact && (
              <div className="dash-card p-5">
                <h2 className="dash-label mb-3">Organiser contact</h2>
                <div className="space-y-2.5 text-[14px]">
                  {contact?.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex min-w-0 items-center gap-2.5 hover:underline"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                  )}
                  {contact?.phone && (
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex min-w-0 items-center gap-2.5 hover:underline"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{contact.phone}</span>
                    </a>
                  )}
                  {contact?.website && (
                    <a
                      href={ensureUrlProtocol(contact.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 items-center gap-2.5 hover:underline"
                    >
                      <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{contact.website}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </StickyRail>
        </div>
      </div>
    </div>
  );
}
