import Glyph from "@/components/dashboard/Glyph";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, CornerDownLeft, History, X } from "lucide-react";
import CenterSheet, { Kbd } from "@/components/dashboard/CenterSheet";
import type { GlyphName } from "@/components/dashboard/Glyph";
import { cn } from "@/lib/utils";
import UserAvatar from "@/components/UserAvatar";
import { searchUsers, searchPosts, searchEvents } from "@/lib/api";

interface GlobalSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FlatResult = { id: string; href: string };
type Category = "all" | "people" | "posts" | "events";

const RESULT_LIMIT = 5;
const EMPTY_RESULTS = { users: [] as any[], posts: [] as any[], events: [] as any[] };
const CATEGORY_OPTIONS: { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "people", label: "People" },
  { id: "posts", label: "Posts" },
  { id: "events", label: "Events" },
];
const JUMP_TO: { label: string; href: string; glyph: GlyphName }[] = [
  { label: "Network", href: "/dashboard/alumni", glyph: "network" },
  { label: "Events", href: "/dashboard/events", glyph: "events" },
  { label: "Posts", href: "/dashboard/posts", glyph: "posts" },
  { label: "Messages", href: "/dashboard/chat", glyph: "messages" },
];
const RECENT_KEY = "nalum-recent-searches";
const readRecent = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
};

const GlobalSearchModal = ({ open, onOpenChange }: GlobalSearchModalProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [isSearching, setIsSearching] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [activeCategory, setActiveCategory] = useState<Category>("all");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentQueryRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [recent, setRecent] = useState<string[]>(readRecent);

  const remember = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...readRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    setRecent(next);
  };
  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
  };

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    // Reset once closed so the next open starts from a blank slate, like Spotlight.
    setQuery("");
    setResults(EMPTY_RESULTS);
    setIsSearching(false);
    setHighlighted(0);
    setActiveCategory("all");
    currentQueryRef.current = "";
  }, [open]);

  const runSearch = async (value: string, category: Category) => {
    const wantPeople = category === "all" || category === "people";
    const wantPosts = category === "all" || category === "posts";
    const wantEvents = category === "all" || category === "events";

    setIsSearching(true);
    try {
      const [usersRes, postsRes, eventsRes] = await Promise.all([
        wantPeople ? searchUsers(value).catch(() => ({ data: { profiles: [] } })) : null,
        wantPosts ? searchPosts(value).catch(() => ({ data: { data: [] } })) : null,
        wantEvents ? searchEvents(value).catch(() => []) : null,
      ]);
      if (currentQueryRef.current !== value) return;
      setResults({
        users: usersRes ? usersRes.data.profiles || [] : [],
        posts: postsRes ? postsRes.data.data || [] : [],
        events: eventsRes || [],
      });
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      if (currentQueryRef.current === value) setIsSearching(false);
    }
  };

  const runQuery = (value: string) => {
    setQuery(value);
    currentQueryRef.current = value;
    setHighlighted(0);
    runSearch(value, activeCategory);
    inputRef.current?.focus();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    currentQueryRef.current = value;
    setHighlighted(0);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length === 0) {
      setResults(EMPTY_RESULTS);
      setIsSearching(false);
      return;
    }

    debounceRef.current = setTimeout(() => runSearch(value, activeCategory), 150);
  };

  // Re-run immediately (no debounce) when the category changes, so switching
  // pills feels instant rather than tied to typing.
  useEffect(() => {
    if (!open || query.trim().length === 0) return;
    runSearch(query, activeCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  const people = results.users.slice(0, RESULT_LIMIT);
  const posts = results.posts.slice(0, RESULT_LIMIT);
  const events = results.events.slice(0, RESULT_LIMIT);

  const flatResults: FlatResult[] = useMemo(
    () => [
      ...people.map((r) => ({ id: r._id, href: `/dashboard/alumni/${r.user._id}` })),
      ...posts.map((p) => ({ id: p._id, href: `/dashboard/posts/${p._id}` })),
      ...events.map((e) => ({ id: e._id, href: `/dashboard/events/${e._id}` })),
    ],
    [people, posts, events]
  );

  const goTo = (href: string) => {
    remember(currentQueryRef.current);
    onOpenChange(false);
    navigate(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatResults.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((i) => (i + 1) % flatResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((i) => (i - 1 + flatResults.length) % flatResults.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = flatResults[highlighted];
      if (target) goTo(target.href);
    }
  };

  const hasQuery = query.trim().length > 0;
  const hasResults = flatResults.length > 0;

  // Running offset into the flat, keyboard-navigable list — each section
  // below claims a contiguous slice starting where the previous one ended.
  let cursor = 0;
  const peopleStart = cursor;
  cursor += people.length;
  const postsStart = cursor;
  cursor += posts.length;
  const eventsStart = cursor;

  const showFooter = hasQuery && hasResults;

  return (
    <CenterSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Quick search"
      description="Search across alumni profiles, posts, and events. Use the arrow keys to navigate and Enter to open."
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      {/* Input: the header of the sheet */}
      <div className="flex shrink-0 items-center gap-3 px-5 pt-4">
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={2.2} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Search people, posts and events"
          className="ui-field-plain h-11 min-w-0 flex-1 border-0 bg-transparent text-[17px] font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-[var(--g-placeholder)]"
        />
        {isSearching ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              currentQueryRef.current = "";
              setResults(EMPTY_RESULTS);
              inputRef.current?.focus();
            }}
            className="btn-gl btn-icon !h-7 !w-7 shrink-0"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span className="hidden sm:inline-flex"><Kbd>Esc</Kbd></span>
        )}
      </div>

      {/* Scope */}
      <div className="shrink-0 px-5 pb-3 pt-2">
        <div className="segmented" role="tablist" aria-label="Search in">
          {CATEGORY_OPTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeCategory === id}
              onClick={() => setActiveCategory(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-[var(--g-hair)] px-2 py-2">
        {!hasQuery ? (
          <>
            {recent.length > 0 && (
              <section className="pb-2">
                <div className="flex items-center justify-between px-3 pb-1 pt-1">
                  <span className="dash-label">Recent</span>
                  <button
                    type="button"
                    onClick={clearRecent}
                    className="text-[12px] font-semibold text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => runQuery(term)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14px] font-medium text-foreground transition-colors hover:bg-[var(--g-soft)]"
                  >
                    <History className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{term}</span>
                  </button>
                ))}
              </section>
            )}
            <section>
              <div className="px-3 pb-1 pt-1"><span className="dash-label">Jump to</span></div>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                {JUMP_TO.map((j) => (
                  <button
                    key={j.href}
                    type="button"
                    onClick={() => goTo(j.href)}
                    className="flex flex-col items-start gap-2 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-[var(--g-soft)]"
                  >
                    <Glyph name={j.glyph} size={24} />
                    <span className="text-[13.5px] font-bold text-foreground">{j.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : !hasResults && !isSearching ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <Search className="h-6 w-6 text-muted-foreground" />
            <p className="mt-3 text-[14px] font-bold text-foreground">No matches for “{query.trim()}”</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">Try a name, a company, a batch year or a topic.</p>
          </div>
        ) : (
          <>
            <ResultSection label="People" count={people.length}>
              {people.map((result, i) => (
                <ResultRow
                  key={result._id}
                  active={highlighted === peopleStart + i}
                  onHover={() => setHighlighted(peopleStart + i)}
                  onSelect={() => goTo(`/dashboard/alumni/${result.user._id}`)}
                >
                  <UserAvatar src={result.profile_picture} name={result.user.name} className="!h-10 !w-10 !text-[13px] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <Highlight text={result.user.name} query={query} className="block truncate text-[14px] font-bold text-foreground" />
                    <span className="block truncate text-[12.5px] text-muted-foreground">
                      {[result.branch, result.batch].filter(Boolean).join(" · ") || "Member"}
                    </span>
                  </div>
                  {result.user.role && <span className="tag shrink-0 capitalize">{result.user.role}</span>}
                </ResultRow>
              ))}
            </ResultSection>

            <ResultSection label="Posts" count={posts.length}>
              {posts.map((post: any, i) => (
                <ResultRow
                  key={post._id}
                  active={highlighted === postsStart + i}
                  onHover={() => setHighlighted(postsStart + i)}
                  onSelect={() => goTo(`/dashboard/posts/${post._id}`)}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--g-tonal)]">
                    <Glyph name="posts" size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Highlight text={post.title} query={query} className="block truncate text-[14px] font-bold text-foreground" />
                    <span className="block truncate text-[12.5px] text-muted-foreground">
                      {post.userId?.name ? `by ${post.userId.name}` : "Post"}
                    </span>
                  </div>
                </ResultRow>
              ))}
            </ResultSection>

            <ResultSection label="Events" count={events.length}>
              {events.map((event: any, i) => {
                const d = new Date(event.event_date);
                const valid = !Number.isNaN(d.getTime());
                return (
                  <ResultRow
                    key={event._id}
                    active={highlighted === eventsStart + i}
                    onHover={() => setHighlighted(eventsStart + i)}
                    onSelect={() => goTo(`/dashboard/events/${event._id}`)}
                  >
                    <span className="tile-gl flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl leading-none">
                      <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">
                        {valid ? d.toLocaleDateString("en-GB", { month: "short" }) : "—"}
                      </span>
                      <span className="mt-0.5 text-[15px] font-extrabold">{valid ? d.getDate() : ""}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <Highlight text={event.title} query={query} className="block truncate text-[14px] font-bold text-foreground" />
                      <span className="block truncate text-[12.5px] text-muted-foreground">
                        {event.location || "Event"}
                      </span>
                    </div>
                  </ResultRow>
                );
              })}
            </ResultSection>
          </>
        )}
      </div>

      {showFooter && (
        <div className="hidden shrink-0 items-center gap-4 border-t border-[var(--g-hair)] px-5 py-2.5 text-[11.5px] text-muted-foreground sm:flex">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          <span className="flex items-center gap-1.5"><Kbd><CornerDownLeft className="h-3 w-3" /></Kbd> open</span>
          <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd> close</span>
        </div>
      )}
    </CenterSheet>
  );
};

// Bold the part of a result that matches what was typed.
function Highlight({ text = "", query, className }: { text?: string; query: string; className?: string }) {
  const q = query.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <span className={className}>{text}</span>;
  return (
    <span className={className}>
      {text.slice(0, i)}
      <mark className="rounded-[4px] bg-primary-subtle px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </span>
  );
}

function ResultSection({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="pb-1.5">
      <div className="px-3 pb-1 pt-2"><span className="dash-label">{label}</span></div>
      {children}
    </section>
  );
}

function ResultRow({
  active,
  onHover,
  onSelect,
  children,
}: {
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onClick={onSelect}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors",
        active ? "bg-[var(--g-soft)]" : "hover:bg-[var(--g-soft)]",
      )}
    >
      {children}
      <CornerDownLeft
        className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-opacity", active ? "opacity-100" : "opacity-0")}
        aria-hidden="true"
      />
    </button>
  );
}

export default GlobalSearchModal;
