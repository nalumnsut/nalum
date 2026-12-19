import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  Globe,
  Mail,
  Maximize2,
  MapPin,
  Phone,
  Share2,
  ThumbsUp,
  Users,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Glyph } from "@/components/dashboard/Glyph";
import { HostBlock, TimingChip } from "@/components/events/EventBits";
import { BASE_URL } from "@/lib/constants";
import { eventTypeLabel } from "@/constants/eventTypes";
import {
  EVENT_TYPE_GLYPH,
  EventRecord,
  ensureUrlProtocol,
  eventTiming,
  formatEventDateLong,
  formatEventTime,
  googleCalendarUrl,
  isOnlineLocation,
  isPastEvent,
  linkInLocation,
  mapsUrl,
} from "@/lib/events";
import { cn } from "@/lib/utils";

const Fact = ({
  icon: Icon,
  title,
  note,
}: {
  icon: LucideIcon;
  title: React.ReactNode;
  note?: React.ReactNode;
}) => (
  <div className="flex gap-3 py-2.5">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--g-tonal)]">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="text-[14px] font-bold leading-snug [overflow-wrap:anywhere]">{title}</div>
      {note && <div className="mt-0.5 text-[12.5px] text-muted-foreground">{note}</div>}
    </div>
  </div>
);

/**
 * Right-hand preview on the events list (xl and up), as in the design mock:
 * banner, type + timing, title, actions, host, facts, about and contact.
 * Below xl a row opens the full event page instead.
 */
export const EventPreview = ({
  event,
  liked,
  onToggleLike,
}: {
  event: EventRecord;
  liked: boolean;
  onToggleLike: (eventId: string) => void;
}) => {
  const past = isPastEvent(event.event_date);
  const online = isOnlineLocation(event.location);
  const joinLink = online ? linkInLocation(event.location) : null;
  const calendarUrl = googleCalendarUrl(event);
  const contact = event.contact_info;
  const pageUrl = `${window.location.origin}/dashboard/events/${event._id}`;

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, url: pageUrl });
        return;
      }
      await navigator.clipboard.writeText(pageUrl);
      toast.success("Link copied");
    } catch {
      /* dismissed */
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={event._id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16 }}
      >
        {event.image_url && (
          <img
            src={`${BASE_URL}${event.image_url}`}
            alt=""
            className="mb-4 aspect-[3/1] w-full rounded-[18px] object-cover"
          />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="tag">
            <Glyph name={EVENT_TYPE_GLYPH[event.event_type] ?? "events"} size={13} />
            {eventTypeLabel(event.event_type)}
          </span>
          <TimingChip timing={eventTiming(event)} />
        </div>

        <h2 className="mt-2.5 text-[22px] font-extrabold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">
          {event.title}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {event.registration_link && !past ? (
            <a
              href={ensureUrlProtocol(event.registration_link)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink"
            >
              Register
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : (
            <span className="mr-1 text-[13px] font-semibold text-muted-foreground">
              {past ? "This event has ended" : "Open to all, no sign-up"}
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleLike(event._id)}
            aria-pressed={liked}
            className={cn("btn-gl", liked && "is-on")}
            aria-label="Upvote this event"
          >
            <ThumbsUp className={cn("h-4 w-4", liked && "fill-current")} />
            {event.likes}
          </button>
          <button type="button" onClick={share} className="btn-gl btn-icon" aria-label="Share">
            <Share2 className="h-4 w-4" />
          </button>
          <Link
            to={`/dashboard/events/${event._id}`}
            className="btn-gl btn-icon"
            aria-label="Open the full event page"
            title="Open full page"
          >
            <Maximize2 className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 rounded-2xl bg-[var(--g-soft)] p-3.5">
          <HostBlock userId={event.created_by} name={event.creator_name} />
        </div>

        <div className="mt-3 divide-y divide-[var(--g-hair)]">
          <Fact
            icon={Calendar}
            title={formatEventDateLong(event.event_date)}
            note={
              <>
                {event.event_time ? formatEventTime(event.event_time) : null}
                {calendarUrl && !past && (
                  <a
                    href={calendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 flex items-center gap-1 font-bold text-foreground hover:underline"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Add to Google Calendar
                  </a>
                )}
              </>
            }
          />
          {event.location && (
            <Fact
              icon={online ? Video : MapPin}
              title={event.location}
              note={
                online ? (
                  joinLink ? (
                    <a href={joinLink} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground hover:underline">
                      Open meeting link
                    </a>
                  ) : (
                    "Online · the link is shared by the host"
                  )
                ) : (
                  <a href={mapsUrl(event.location)} target="_blank" rel="noopener noreferrer" className="font-bold text-foreground hover:underline">
                    View map
                  </a>
                )
              }
            />
          )}
          {event.max_participants ? (
            <Fact icon={Users} title={`${event.max_participants} seats`} note="Maximum participants" />
          ) : null}
        </div>

        {event.description && (
          <>
            <h3 className="dash-label mt-5">About</h3>
            <p className="mt-2 whitespace-pre-line break-words text-[14px] leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </>
        )}

        {(contact?.email || contact?.phone || contact?.website) && (
          <>
            <h3 className="dash-label mt-5">Organiser contact</h3>
            <div className="mt-2 flex flex-col gap-1">
              {[
                contact?.email && { icon: Mail, href: `mailto:${contact.email}`, label: contact.email },
                contact?.phone && { icon: Phone, href: `tel:${contact.phone}`, label: contact.phone },
                contact?.website && { icon: Globe, href: ensureUrlProtocol(contact.website), label: contact.website },
              ]
                .filter(Boolean)
                .map((c) => {
                  const { icon: Icon, href, label } = c as { icon: LucideIcon; href: string; label: string };
                  return (
                    <a
                      key={href}
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 text-[13.5px] font-semibold transition-colors hover:bg-[var(--g-soft)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--g-tonal)]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate">{label}</span>
                    </a>
                  );
                })}
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
