import { ReactNode } from "react";
import { PreloadLink } from "@/components/PreloadLink";
import UserAvatar from "@/components/UserAvatar";
import { Glyph, GlyphName } from "@/components/dashboard/Glyph";
import { usePendingConnections, useUpcomingEvents } from "@/hooks/useDashboardSummary";
import { useConversations } from "@/hooks/useConversations";
import { formatEventTime } from "@/lib/events";
import { cn } from "@/lib/utils";

interface PendingRequest {
  _id?: string;
  requester?: { _id?: string; name?: string; profilePicture?: string };
}

interface TodayItem {
  key: string;
  to: string;
  glyph: GlyphName;
  /** The headline: "3 requests", "4 unread", "Sunday". */
  big: string;
  /** Two or three words under the headline, for narrow columns. */
  short: string;
  /** A full sentence, for when the item has room. */
  long: string;
  extra?: ReactNode;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const firstName = (name?: string) => name?.trim().split(/\s+/)[0] || "Someone";

/** "Priya", "Priya and Karan", "Priya, Karan and 1 more". */
const nameList = (names: string[]) => {
  if (names.length <= 1) return names[0] ?? "Someone";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
};

const dayWord = (date: Date) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const diff = Math.floor((date.getTime() - start.getTime()) / DAY_MS);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "long" });
};

const useTodayItems = (): TodayItem[] => {
  const { data: pending = [] } = usePendingConnections();
  const { data: events = [] } = useUpcomingEvents();
  const { conversations } = useConversations();

  const items: TodayItem[] = [];
  const requests = pending as PendingRequest[];

  if (requests.length > 0) {
    const n = requests.length;
    items.push({
      key: "requests",
      to: "/dashboard/alumni?tab=requests",
      glyph: "network",
      big: `${n} ${n === 1 ? "request" : "requests"}`,
      short: "to connect",
      long: `${nameList(requests.map((r) => firstName(r.requester?.name)))} ${n === 1 ? "wants" : "want"} to connect`,
      extra: (
        <span className="flex">
          {requests.slice(0, 3).map((request, i) => (
            <UserAvatar
              key={request._id ?? i}
              src={request.requester?.profilePicture}
              name={request.requester?.name || "Someone"}
              size="sm"
              className={cn("!h-6 !w-6 !text-[9px] ring-2 ring-card", i > 0 && "-ml-[7px]")}
            />
          ))}
        </span>
      ),
    });
  }

  const unreadChats = conversations.filter(
    (conv: { unreadCount?: number }) => (conv.unreadCount || 0) > 0,
  );
  const unread = unreadChats.reduce(
    (acc: number, conv: { unreadCount?: number }) => acc + (conv.unreadCount || 0),
    0,
  );
  if (unread > 0) {
    items.push({
      key: "messages",
      to: "/dashboard/chat",
      glyph: "messages",
      big: `${unread} unread`,
      short: unread === 1 ? "message" : "messages",
      long: `${unread === 1 ? "message" : "messages"} in ${unreadChats.length} ${unreadChats.length === 1 ? "chat" : "chats"}`,
    });
  }

  const next = events.find((event) => {
    const at = new Date(event.event_date).getTime();
    return !Number.isNaN(at) && at <= Date.now() + WEEK_MS;
  });
  if (next) {
    const date = new Date(next.event_date);
    const time = formatEventTime(next.event_time);
    items.push({
      key: "event",
      to: `/dashboard/events/${next._id}`,
      glyph: "events",
      big: dayWord(date),
      short: next.title,
      long: [next.title, time].filter(Boolean).join(", "),
    });
  }

  return items;
};

// "At a glance": what changed since you were last here, sized to fit.
// Wide screens get one card per item, sharing the row. Phones get a single
// card split into columns; the copy shortens as the columns narrow, so three
// items read "3 requests / to connect" while one item gets a full sentence.
export const TodayStrip = () => {
  const items = useTodayItems();
  const n = items.length;

  return (
    <section aria-label="At a glance">
      <h2 className="dash-label mb-2.5">At a glance</h2>

      {n === 0 ? (
        <div className="dash-card flex items-center gap-3 px-4 py-3.5 text-[13.5px] text-muted-foreground">
          <Glyph name="home" size={22} />
          You're all caught up. Nothing new since your last visit.
        </div>
      ) : (
        <>
          {/* Wide: a card each */}
          <div
            className={cn(
              "hidden gap-3 md:grid",
              n === 1 ? "grid-cols-1" : n === 2 ? "grid-cols-2" : "grid-cols-3",
            )}
          >
            {items.map((item) => (
              <PreloadLink
                key={item.key}
                to={item.to}
                className={cn(
                  "dash-card dash-card-hover flex min-w-0 gap-3.5 p-4",
                  n === 1 ? "items-center" : "flex-col",
                )}
              >
                <span className="flex items-center justify-between">
                  <Glyph name={item.glyph} active size={26} />
                  {n > 1 && item.extra}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px] font-extrabold tracking-[-0.02em] text-foreground">
                    {item.big}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-muted-foreground">
                    {item.long}
                  </span>
                </span>
                {n === 1 && item.extra}
              </PreloadLink>
            ))}
          </div>

          {/* Phone: one card, split into columns */}
          <div className="dash-card flex divide-x divide-[var(--g-hair)] overflow-hidden md:hidden">
            {items.map((item) => (
              <PreloadLink
                key={item.key}
                to={item.to}
                className={cn(
                  "flex min-w-0 flex-1 transition-colors active:bg-secondary",
                  n === 1 ? "items-center gap-3 p-4" : "flex-col gap-3 p-3.5",
                )}
              >
                <Glyph name={item.glyph} active size={n === 3 ? 24 : 26} />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate font-extrabold tracking-[-0.02em] text-foreground",
                      n === 3 ? "text-[15px]" : "text-[16px]",
                    )}
                  >
                    {item.big}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-muted-foreground",
                      n === 3 ? "truncate text-[12.5px]" : "line-clamp-2 text-[13px]",
                    )}
                  >
                    {n === 3 ? item.short : item.long}
                  </span>
                </span>
                {n === 1 && item.extra}
              </PreloadLink>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default TodayStrip;
