import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { FadeIn, Stagger, StaggerItem } from "@/components/ui/motion";
import { PreloadLink } from "@/components/PreloadLink";
import SuggestedConnections from "@/components/dashboard/SuggestedConnections";
import UpcomingEventsCard from "@/components/dashboard/UpcomingEventsCard";
import TodayStrip from "@/components/dashboard/TodayStrip";
import StickyRail from "@/components/dashboard/StickyRail";
import CreateMenu from "@/components/dashboard/CreateMenu";
import RecentPostsCard from "@/components/posts/RecentPostsCard";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

// Everyone reads their own name first, so the greeting leads on the given name.
const givenName = (name?: string) => name?.trim().split(/\s+/)[0] || "there";

const partOfDay = (hour: number) =>
  hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";

// Home: greeting with the two things people come here to do, a single row of
// what changed today, then the community feed beside people and dates.
// The full post listing lives at /dashboard/posts — this page deliberately
// does not duplicate its search, tag filters or pagination.
const DashboardHome = () => {
  const { user } = useAuth();
  const headerRef = useRef<HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const now = new Date();
  const today = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  useEffect(() => {
    const scrollEl = headerRef.current?.closest("main");
    if (!scrollEl) return;
    const onScroll = () => setIsScrolled(scrollEl.scrollTop > 4);
    onScroll();
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollEl.removeEventListener("scroll", onScroll);
  }, []);

  // Pin the rail right under the sticky header.
  const railOffset = useCallback(() => (headerRef.current?.offsetHeight ?? 0) + 8, []);

  return (
    <div className="text-foreground">
      <header
        ref={headerRef}
        className={cn(
          "z-20 transition-[border-color] duration-150 md:sticky md:top-0 md:-mx-8 md:-mt-7 md:border-b md:bg-card/95 md:px-8 md:pb-4 md:pt-7 md:backdrop-blur",
          isScrolled ? "md:border-border/70" : "md:border-transparent",
        )}
      >
        <FadeIn className="flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted-foreground">{today}</p>
            <h1 className="mt-1 dash-h1">
              {partOfDay(now.getHours())}, {givenName(user?.name)}
            </h1>
          </div>
          {/* Phone has search in the header and + in the tab bar. */}
          <div className="hidden gap-2 md:flex">
            <PreloadLink to="/dashboard/alumni" className="btn-accent">
              <Search className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              Find people
            </PreloadLink>
            <CreateMenu />
          </div>
        </FadeIn>
      </header>

      <div className="mt-6 flex flex-wrap items-start gap-8 md:mt-2">
        {/* Main column: At a glance sits above the feed, at the feed's width. */}
        <div className="min-w-0 flex-[999_1_480px]">
          <Stagger className="flex flex-col gap-7">
            <StaggerItem>
              <TodayStrip />
            </StaggerItem>
            <StaggerItem>
              <RecentPostsCard />
            </StaggerItem>
          </Stagger>
        </div>

        {/* Rail — sits beside the feed when there's room, below it when not. */}
        <StickyRail offset={railOffset} minWidth={768} className="flex-[1_1_340px] lg:max-w-[380px]">
          <Stagger delayChildren={0.14} className="flex flex-col gap-7">
            <StaggerItem>
              <SuggestedConnections />
            </StaggerItem>
            <StaggerItem>
              <UpcomingEventsCard />
            </StaggerItem>
          </Stagger>
        </StickyRail>
      </div>
    </div>
  );
};

export default DashboardHome;
