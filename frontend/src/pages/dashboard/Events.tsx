import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import io from "socket.io-client";
import { Plus } from "lucide-react";
import { Glyph } from "@/components/dashboard/Glyph";
import { EmptyState } from "@/components/ui/EmptyState";
import { SmartPagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { EventRow } from "@/components/events/EventRow";
import { EventPreview } from "@/components/events/EventPreview";
import StickyRail from "@/components/dashboard/StickyRail";
import { MyEventsPanel } from "@/components/events/MyEventsPanel";
import { FadeIn } from "@/components/ui/motion";
import api from "@/lib/api";
import { DURATION, SPRING, popVariants, switchVariants } from "@/lib/motion";
import { BASE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { canHostEvents } from "@/lib/permissions";
import { EVENT_TYPES, EVENT_TYPE_LABELS } from "@/constants/eventTypes";
import { EventRecord } from "@/lib/events";

type Tab = "all" | "my";

const TAB_OPTIONS: readonly { value: Tab; label: string }[] = [
  { value: "all", label: "Upcoming" },
  { value: "my", label: "Hosted by you" },
];

const EventRowSkeleton = () => (
  <div className="flex gap-4 border-b border-border py-4">
    <Skeleton className="h-16 w-16 shrink-0 rounded-[14px] sm:h-[88px] sm:w-[88px] sm:rounded-[18px]" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-full" />
    </div>
  </div>
);

export default function Events() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Only alumni and faculty can host, so only they get the My Events half.
  const canHost = canHostEvents(user?.role);
  const tab: Tab = canHost && searchParams.get("tab") === "my" ? "my" : "all";

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [likedEvents, setLikedEvents] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedEvent = events.find((e) => e._id === selectedId) ?? events[0] ?? null;
  const headerRef = useRef<HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const scrollEl = headerRef.current?.closest("main");
    if (!scrollEl) return;
    const onScroll = () => setIsScrolled(scrollEl.scrollTop > 4);
    onScroll();
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollEl.removeEventListener("scroll", onScroll);
  }, []);

  const railOffset = useCallback(
    () => (headerRef.current?.offsetHeight ?? 0) + 16,
    [],
  );

  const fetchEvents = useCallback(async (page: number, type: string) => {
    try {
      setLoading(true);
      const response = await api.get(
        `/events/approved?page=${page}&limit=9&event_type=${type}`
      );
      if (response.data.success) {
        setEvents(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== "all") return;
    fetchEvents(currentPage, filterType);
  }, [tab, currentPage, filterType, fetchEvents]);

  useEffect(() => {
    api
      .get("/events/my/liked")
      .then((res) => {
        if (res.data.success) setLikedEvents(new Set(res.data.data));
      })
      .catch((error) => console.error("Error fetching liked events:", error));
  }, []);

  // Admin approvals land without a page refresh.
  useEffect(() => {
    if (tab !== "all") return;

    const socket = io(BASE_URL, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    socket.on("event:approved", (data: { title: string }) => {
      fetchEvents(currentPage, filterType);
      toast.success(`New event "${data.title}" is now available!`);
    });

    return () => {
      socket.disconnect();
    };
  }, [tab, currentPage, filterType, fetchEvents]);

  const handleToggleLike = async (eventId: string) => {
    try {
      const response = await api.post(`/events/${eventId}/like`);
      if (!response.data.success) return;

      const { liked, likes } = response.data;
      setLikedEvents((prev) => {
        const next = new Set(prev);
        if (liked) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      setEvents((prev) =>
        prev.map((event) => (event._id === eventId ? { ...event, likes } : event))
      );
    } catch (error) {
      console.error("Error liking event:", error);
      toast.error("Failed to upvote event");
    }
  };

  const setTab = (next: Tab) => {
    const params = new URLSearchParams(searchParams);
    if (next === "my") params.set("tab", "my");
    else params.delete("tab");
    setSearchParams(params, { replace: true });
  };

  return (
    // No page-level wrapper animation: the header's fade and the panel's own
    // entrance below already cover the page, and stacking a third rise on top
    // of them just moves the same pixels twice.
    <div className="flex flex-1 flex-col text-foreground">
      <div className="flex flex-1 flex-col pb-10">
        {/* Header — keyed on the tab so the title and its description
            cross-fade with the panel below. Stays pinned on desktop scroll. */}
        <header
          ref={headerRef}
          className={cn(
            "z-20 transition-[border-color] duration-150 md:sticky md:top-0 md:-mx-8 md:-mt-7 md:border-b md:bg-card/95 md:px-8 md:pb-4 md:pt-7 md:backdrop-blur",
            isScrolled ? "md:border-border/70" : "md:border-transparent",
          )}
        >
          <FadeIn className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: DURATION.fast }}
              >
                <h1 className="dash-h1">
                  Events
                </h1>
                <p className="dash-sub">
                  {tab === "my"
                    ? "Events you host and where each one stands in review."
                    : "Workshops, meetups, talks and reunions from the NSUT community."}
                </p>
              </motion.div>
            </AnimatePresence>

            {canHost && (
              <div className="flex flex-wrap items-center gap-2">
                <div role="tablist" aria-label="Event view" className="segmented">
                  {TAB_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      role="tab"
                      aria-selected={tab === o.value}
                      onClick={() => setTab(o.value)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <Link to="/dashboard/host-event" className="btn-accent max-sm:hidden">
                  <Plus className="h-4 w-4" />
                  Host an event
                </Link>
              </div>
            )}
          </FadeIn>

          {tab === "all" && (
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto scrollbar-hide px-4 py-1 md:mx-0 md:px-0">
              {["all", ...EVENT_TYPES].map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={filterType === type}
                  onClick={() => {
                    setFilterType(type);
                    setCurrentPage(1);
                  }}
                  className="chip"
                >
                  {type === "all" ? "All" : EVENT_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* `mode="wait"` matters here: the two panels have very different
            heights, and overlapping them would make the page jump. No
            `initial={false}`: that would propagate "skip your entrance" to
            every descendant and flatten the row cascades inside. */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            variants={switchVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="mt-4 flex flex-1 flex-col"
          >
            {tab === "my" ? (
              <MyEventsPanel />
            ) : (
              <div className="flex-1 xl:flex xl:gap-8">
               <div className="min-w-0 flex-1">
                {/* Listing */}
                {loading ? (
                  <div>
                    <EventRowSkeleton />
                    <EventRowSkeleton />
                    <EventRowSkeleton />
                  </div>
                ) : events.length === 0 ? (
                  <EmptyState
                    icon={
                      <span className="mx-auto flex justify-center">
                        <Glyph name="events" size={40} />
                      </span>
                    }
                    title="No events found"
                    description={
                      filterType === "all"
                        ? "Check back later for upcoming events from the alumni community."
                        : "No events in this category right now. Try clearing the filter."
                    }
                  />
                ) : (
                  <>
                    {/* Keyed on page + filter so paging or re-filtering
                        re-runs the cascade instead of swapping rows silently. */}
                    <div
                      key={`${currentPage}-${filterType}`}
                    >
                      {events.map((event, index) => (
                        <EventRow
                          key={event._id}
                          event={event}
                          index={index}
                          liked={likedEvents.has(event._id)}
                          onToggleLike={handleToggleLike}
                          onSelect={setSelectedId}
                          selected={selectedEvent?._id === event._id}
                          isOwn={
                            !!user?.email && event.creator_email === user.email
                          }
                        />
                      ))}
                    </div>

                    <div className="pt-6">
                      <SmartPagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                      />
                    </div>
                  </>
                )}
               </div>

                {/* Wide screens: the selected event previews beside the list.
                    The outer column stretches to full height so the border
                    runs all the way down, while StickyRail stays pinned. */}
                {selectedEvent && (
                  <div className="hidden w-[380px] shrink-0 border-l border-border xl:block xl:pl-8 2xl:w-[420px]">
                    <StickyRail
                      aria-label="Event details"
                      offset={railOffset}
                      minWidth={1280}
                    >
                      <EventPreview
                        event={selectedEvent}
                        liked={likedEvents.has(selectedEvent._id)}
                        onToggleLike={handleToggleLike}
                      />
                    </StickyRail>
                  </div>
                )}
               </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile host shortcut */}
      {/* Phone: the tab bar's + button covers creating, so no floating button here. */}
    </div>
  );
}
