import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Globe, MapPin, ThumbsUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";
import { Glyph } from "@/components/dashboard/Glyph";
import { TimingChip } from "@/components/events/EventBits";
import { eventTypeLabel } from "@/constants/eventTypes";
import {
  EventRecord,
  formatEventTime,
  ensureUrlProtocol,
  isOnlineLocation,
  eventTiming,
  EVENT_TYPE_GLYPH,
} from "@/lib/events";
import { SPRING_POP, blockEntrance } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface EventRowProps {
  event: EventRecord;
  liked: boolean;
  onToggleLike: (eventId: string) => void;
  /** Shows the "Hosted by you" pill on events the viewer created. */
  isOwn?: boolean;
  /** Position in the list. The first row is the "next" event and gets the ink tile. */
  index?: number;
  /** When set, wide screens (xl) select the row into the side preview
   *  instead of opening the event page. */
  onSelect?: (eventId: string) => void;
  selected?: boolean;
}

const isOnline = isOnlineLocation;

// Hairline-separated list row: large date tile, details, upvote and register.
export const EventRow = ({
  event,
  liked,
  onToggleLike,
  isOwn,
  index = 0,
  onSelect,
  selected = false,
}: EventRowProps) => {
  const navigate = useNavigate();
  const d = new Date(event.event_date);
  const valid = !isNaN(d.getTime());
  const tile = {
    month: valid ? d.toLocaleString("en-US", { month: "short" }) : "",
    day: valid ? d.getDate() : "",
    dow: valid ? d.toLocaleString("en-US", { weekday: "short" }) : "",
  };
  const goToDetail = () => {
    if (onSelect && window.matchMedia("(min-width: 1280px)").matches) {
      onSelect(event._id);
      return;
    }
    navigate(`/dashboard/events/${event._id}`);
  };
  const PlaceIcon = isOnline(event.location) ? Globe : MapPin;
  const timing = eventTiming(event);
  const time = event.event_time ? formatEventTime(event.event_time) : "";

  return (
    <motion.article
      onClick={goToDetail}
      aria-current={selected || undefined}
      {...blockEntrance(index)}
      className={cn(
        "group -mx-3 flex cursor-pointer gap-4 rounded-[20px] border-b border-border px-3 py-4 transition-colors last:border-b-0 hover:bg-secondary/60",
        selected && "xl:bg-[var(--g-soft)] xl:hover:bg-[var(--g-soft)]",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex h-[88px] w-[88px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[18px] leading-none max-sm:h-16 max-sm:w-16 max-sm:rounded-[14px]",
          index === 0 ? "tile-ink" : "tile-gl"
        )}
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] opacity-70">
          {tile.month}
        </span>
        <span className="text-[28px] font-extrabold tracking-tight max-sm:text-[20px]">
          {tile.day}
        </span>
        <span className="text-[11px] font-semibold opacity-70">{tile.dow}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag">
              <Glyph name={EVENT_TYPE_GLYPH[event.event_type] ?? "events"} size={13} />
              {eventTypeLabel(event.event_type)}
            </span>
            <TimingChip timing={timing} />
            {isOwn && (
              <span className="inline-flex h-6 items-center rounded-full bg-primary-subtle px-2.5 text-[11.5px] font-semibold text-primary-subtle-foreground">
                Hosted by you
              </span>
            )}
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-[16px] font-extrabold leading-snug tracking-[-0.015em] [overflow-wrap:anywhere] group-hover:underline">
            {event.title}
          </h3>
          <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[13px] text-muted-foreground">
            {time && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {time}
              </span>
            )}
            {event.location && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <PlaceIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{event.location}</span>
              </span>
            )}
            {event.max_participants ? (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                {event.max_participants} seats
              </span>
            ) : null}
          </div>
          {event.creator_name && (
            <div className="mt-2 flex items-center gap-2 text-[13px] text-muted-foreground">
              <UserAvatar name={event.creator_name} className="!h-5 !w-5 !text-[9px]" />
              <span className="min-w-0 truncate">
                Hosted by{" "}
                <span className="font-semibold text-foreground">
                  {isOwn ? "you" : event.creator_name}
                </span>
              </span>
            </div>
          )}
          <p className="mt-2 line-clamp-2 text-[13.5px] text-muted-foreground">
            {event.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end sm:justify-between">
          <button
            type="button"
            aria-pressed={liked}
            aria-label={liked ? "Remove upvote" : "Upvote this event"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(event._id);
            }}
            className="btn-gl gap-1.5 !px-3.5"
          >
            <motion.span
              key={String(liked)}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={SPRING_POP}
              className="flex"
            >
              <ThumbsUp className={cn("h-4 w-4", liked && "fill-current")} />
            </motion.span>
            {event.likes}
          </button>

          {event.registration_link ? (
            <a
              href={ensureUrlProtocol(event.registration_link)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="btn-ink"
            >
              Register
            </a>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                // Always the full page; clicking the row itself previews.
                navigate(`/dashboard/events/${event._id}`);
              }}
              className="btn-gl"
            >
              View
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};
