import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FilterPillSelect } from "@/components/ui/FilterPillSelect";
import { FilterPillCombobox } from "@/components/ui/FilterPillCombobox";
import {
  Search,
  Filter,
  ChevronDown,
  X,
  Loader2,
  Map as MapIcon,
} from "lucide-react";
import { useAlumniDirectory } from "@/hooks/useAlumniDirectory";
import { useResponsivePagination } from "@/hooks/useResponsivePagination";
import { AlumniCard } from "@/components/alumni/AlumniCard";
import { AlumniCardSkeleton } from "@/components/alumni/AlumniCardSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SmartPagination } from "@/components/ui/pagination";
import { BRANCHES, CAMPUSES } from "@/constants/branches";
import UserAvatar from "@/components/UserAvatar";
import { MyConnectionsPanel } from "@/components/connections/MyConnectionsPanel";
import { cn, apiErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { Glyph } from "@/components/dashboard/Glyph";
import { useConversations } from "@/hooks/useConversations";
import { usePendingConnections } from "@/hooks/useDashboardSummary";

// Most recent grad years first — covers next year's incoming students down
// through six decades of alumni.
const CURRENT_YEAR = new Date().getFullYear();
const CLASS_YEARS = Array.from({ length: 61 }, (_, i) => String(CURRENT_YEAR + 1 - i));

type Tab = "all" | "my" | "requests";

const ROLE_OPTIONS = [
  { value: "all", label: "Everyone" },
  { value: "alumni", label: "Alumni" },
  { value: "student", label: "Students" },
  { value: "faculty", label: "Faculty" },
] as const;

const HEADINGS: Record<string, string> = {
  all: "People",
  alumni: "Alumni",
  student: "Students",
  faculty: "Faculty",
};

const AlumniDirectory = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { createConversation } = useConversations();
  const { data: pending = [] } = usePendingConnections();
  const { user } = useAuth();
  const { data: connectedCount = 0 } = useQuery({
    queryKey: ["connections", user?.id, "accepted"],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await api.get("/chat/connections?status=accepted");
      // Cache the list itself: MyConnectionsPanel reads this same key and
      // expects an array. Only the count is derived here.
      return (data.data ?? []) as unknown[];
    },
    select: (list) => list.length,
  });

  // "Connected" cards carry a message button: open (or start) the thread.
  const handleMessage = async (recipientId: string) => {
    try {
      const conversation = await createConversation.mutateAsync(recipientId);
      navigate("/dashboard/chat", { state: { conversation } });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to start conversation"));
    }
  };

  const rawTab = searchParams.get("tab");
  const tab: Tab = rawTab === "my" ? "my" : rawTab === "requests" ? "requests" : "all";
  const setTab = (next: Tab) => {
    const params = new URLSearchParams(searchParams);
    if (next !== "all") params.set("tab", next);
    else params.delete("tab");
    setSearchParams(params, { replace: true });
  };

  // Whether the "Advanced" panel is expanded inline below the filter pills.
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Matches the hook's own page size so the loading skeleton holds the same
  // footprint as a full page of results instead of shrinking mid-search.
  const itemsPerPage = useResponsivePagination();

  const {
    alumni,
    isLoading,
    hasSearched,
    currentPage,
    totalPages,
    filters,
    skillInput,
    showClearButton,
    setSkillInput,
    handleFilterChange,
    handleAddSkill,
    handleRemoveSkill,
    handleSearch,
    handleClearResults,
    handlePageChange,
    handleConnect,
    getFilteredAlumni,
  } = useAlumniDirectory();

  // Only the fields tucked inside the advanced panel count toward its badge —
  // Class Year / Branch / Campus / Connections / User Type are always-visible
  // pills with their own clear button.
  const advancedFilterCount = [
    filters.company,
    filters.city,
    filters.country,
    filters.skills.length > 0,
  ].filter(Boolean).length;

  const handleClearAdvancedFilters = () => {
    handleFilterChange("company", "");
    handleFilterChange("city", "");
    handleFilterChange("country", "");
    handleFilterChange("skills", []);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-foreground">
      {/* Main Content */}
      <div>
        <div>

          {/* Header: title on the left, view switch on the right */}
          <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1 sm:flex-none">
              <div className="flex items-center justify-between gap-3">
                <h1 className="dash-h1">Network</h1>
                {/* Phone: the map sits by the title so the tabs keep one row. */}
                <Link to="/dashboard/alumni/map" className="btn-gl btn-icon sm:hidden" aria-label="Alumni map">
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="dash-sub">
                {tab === "my"
                  ? "The people you're connected with."
                  : tab === "requests"
                    ? "Requests waiting on you, and ones you've sent."
                    : "Verified alumni, students and faculty from NSUT."}
              </p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
              <div role="tablist" aria-label="Network views" className="segmented">
                <button type="button" role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}>
                  Discover
                </button>
                <button type="button" role="tab" aria-selected={tab === "my"} onClick={() => setTab("my")}>
                  My network
                  {connectedCount > 0 && (
                    <span className="font-semibold text-muted-foreground">· {connectedCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "requests"}
                  onClick={() => setTab("requests")}
                >
                  Requests
                  {pending.length > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                      {pending.length}
                    </span>
                  )}
                </button>
              </div>
              <Link to="/dashboard/alumni/map" className="btn-gl max-sm:hidden" aria-label="Alumni map">
                <MapIcon className="h-4 w-4" aria-hidden="true" />
                Map
              </Link>
            </div>
          </header>

          {tab !== "all" ? (
            <MyConnectionsPanel view={tab} />
          ) : (
            <>
              {/* Search and filters */}
              <div className="mb-6">
                <div className="space-y-3">
                  <div className="relative">
                    <label className="field-soft h-[50px] px-5">
                      <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span className="sr-only">Search the network</span>
                      <input
                        placeholder="Search by name"
                        value={filters.name}
                        onChange={(e) => handleFilterChange("name", e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSearch();
                        }}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                        className="text-[14.5px]"
                      />
                      {showClearButton && (
                        <button
                          type="button"
                          onClick={handleClearResults}
                          className="-mr-2 flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[12.5px] font-bold text-foreground hover:bg-black/5"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Clear all
                        </button>
                      )}
                    </label>

                      {/* Mobile Search Dropdown */}
                      {isSearchFocused && filters.name && (
                        <div className="md:hidden absolute top-full mt-2 left-0 right-0 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden max-h-80 overflow-y-auto">
                          {isLoading ? (
                            <div className="p-4 flex items-center justify-center text-muted-foreground">
                              <Loader2 className="h-5 w-5 animate-spin mr-2" />
                              Searching...
                            </div>
                          ) : alumni.length > 0 ? (
                            <div className="py-2">
                              {alumni.slice(0, 5).map((profile) => (
                                <div
                                  key={profile._id}
                                  onClick={() => navigate(`/dashboard/alumni/${profile.user._id}`)}
                                  className="flex items-center gap-3 px-4 py-3 hover:bg-accent cursor-pointer transition-colors"
                                >
                                  <UserAvatar
                                    src={profile.profile_picture}
                                    name={profile.user.name}
                                    size="sm"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">
                                      {profile.user.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                      {profile.batch} • {profile.branch}
                                    </p>
                                  </div>
                                </div>
                              ))}
                              <div
                                onClick={() => {
                                  setIsSearchFocused(false);
                                }}
                                className="px-4 py-2 text-center text-xs text-primary font-medium cursor-pointer border-t border-border hover:bg-accent"
                              >
                                View all {alumni.length} results
                              </div>
                            </div>
                          ) : hasSearched ? (
                            <div className="p-4 text-center text-muted-foreground text-sm">
                              No alumni found matching "{filters.name}"
                            </div>
                          ) : null}
                        </div>
                      )}
                  </div>

                  {/* Who, then the finer filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="radiogroup"
                      aria-label="Who"
                      className="-mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 py-1 scrollbar-hide sm:mx-0 sm:w-auto sm:overflow-visible sm:border-r sm:border-[var(--g-hair)] sm:px-0 sm:py-0 sm:pr-2.5"
                    >
                      {ROLE_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          role="radio"
                          aria-checked={filters.roleFilter === o.value}
                          onClick={() => handleFilterChange("roleFilter", o.value)}
                          className="chip"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>

                    <FilterPillCombobox
                      value={filters.batch}
                      onValueChange={(value) => handleFilterChange("batch", value)}
                      onClear={() => handleFilterChange("batch", "")}
                      placeholder="Batch"
                      searchPlaceholder="Search year..."
                      options={CLASS_YEARS}
                    />

                    <FilterPillCombobox
                      value={filters.branch}
                      onValueChange={(value) => handleFilterChange("branch", value)}
                      onClear={() => handleFilterChange("branch", "")}
                      placeholder="Branch"
                      searchPlaceholder="Search branch..."
                      options={BRANCHES}
                      triggerClassName="max-w-[220px]"
                    />

                    <FilterPillSelect
                      value={filters.campus}
                      onValueChange={(value) => handleFilterChange("campus", value)}
                      onClear={() => handleFilterChange("campus", "")}
                      placeholder="Campus"
                      options={CAMPUSES}
                      triggerClassName="w-auto"
                    />

                    <FilterPillSelect
                      value={filters.connectionFilter === "all" ? "" : filters.connectionFilter}
                      onValueChange={(value) => handleFilterChange("connectionFilter", value)}
                      onClear={() => handleFilterChange("connectionFilter", "all")}
                      placeholder="Connection"
                      options={["connected", "not_connected"]}
                      labels={{ connected: "Connected", not_connected: "Not connected" }}
                      triggerClassName="w-auto"
                    />

                    <button
                      type="button"
                      onClick={() => setAdvancedOpen((open) => !open)}
                      aria-expanded={advancedOpen}
                      className={cn("chip", advancedFilterCount > 0 && "is-on")}
                    >
                      <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                      More filters
                      {advancedFilterCount > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-vermilion px-1.5 text-[11px] font-bold text-white">
                          {advancedFilterCount}
                        </span>
                      )}
                      <ChevronDown
                        className={cn("h-3.5 w-3.5 transition-transform duration-200", advancedOpen && "rotate-180")}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Advanced Panel — extends the filter section in place */}
                  {advancedOpen && (
                    <div className="space-y-4 rounded-[22px] bg-[var(--g-soft)] p-4 animate-in fade-in slide-in-from-top-2 duration-200 md:p-5">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {/* Company Filter */}
                        <div className="space-y-2">
                          <Label htmlFor="company" className="text-[13px] font-semibold text-foreground">
                            Company
                          </Label>
                          <Input
                            id="company"
                            placeholder="Search by company..."
                            value={filters.company}
                            onChange={(e) =>
                              handleFilterChange("company", e.target.value)
                            }
                            className="h-10 rounded-xl border-0 bg-card text-[13.5px] shadow-[0_0_0_1px_var(--g-line)] placeholder:text-muted-foreground focus-visible:ring-0"
                          />
                        </div>

                        {/* City Filter */}
                        <div className="space-y-2">
                          <Label htmlFor="city" className="text-[13px] font-semibold text-foreground">
                            City
                          </Label>
                          <Input
                            id="city"
                            placeholder="Search by city..."
                            value={filters.city}
                            onChange={(e) =>
                              handleFilterChange("city", e.target.value)
                            }
                            className="h-10 rounded-xl border-0 bg-card text-[13.5px] shadow-[0_0_0_1px_var(--g-line)] placeholder:text-muted-foreground focus-visible:ring-0"
                          />
                        </div>

                        {/* Country Filter */}
                        <div className="space-y-2">
                          <Label htmlFor="country" className="text-[13px] font-semibold text-foreground">
                            Country
                          </Label>
                          <Input
                            id="country"
                            placeholder="Search by country..."
                            value={filters.country}
                            onChange={(e) =>
                              handleFilterChange("country", e.target.value)
                            }
                            className="h-10 rounded-xl border-0 bg-card text-[13.5px] shadow-[0_0_0_1px_var(--g-line)] placeholder:text-muted-foreground focus-visible:ring-0"
                          />
                        </div>

                      </div>

                      {/* Skills Filter */}
                      <div className="space-y-2">
                        <Label htmlFor="skills" className="text-[13px] font-semibold text-foreground">
                          Skills
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            id="skills"
                            placeholder="Add skill to filter"
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddSkill();
                              }
                            }}
                            className="h-10 rounded-xl border-0 bg-card text-[13.5px] shadow-[0_0_0_1px_var(--g-line)] placeholder:text-muted-foreground focus-visible:ring-0"
                          />
                          <button type="button" onClick={handleAddSkill} className="btn-gl">
                            Add
                          </button>
                        </div>
                        {filters.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {filters.skills.map((skill, index) => (
                              <button
                                key={index}
                                type="button"
                                className="tag bg-card shadow-[inset_0_0_0_1px_var(--g-line)] hover:shadow-[inset_0_0_0_1px_var(--g-line-strong)]"
                                onClick={() => handleRemoveSkill(skill)}
                                aria-label={`Remove ${skill}`}
                              >
                                {skill}
                                <X className="h-3 w-3" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleClearAdvancedFilters}
                          className="text-[13px] font-bold text-muted-foreground hover:text-foreground"
                        >
                          Clear these filters
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Results */}
              {isLoading ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(232px,1fr))] gap-4 mb-6">
                  {Array.from({ length: Math.max(alumni.length, itemsPerPage) }).map((_, i) => (
                    <AlumniCardSkeleton key={i} />
                  ))}
                </div>
              ) : !hasSearched ? (
                <EmptyState
                  icon={<Glyph name="network" active size={44} className="mx-auto" />}
                  title="Find your people"
                  description="Search by name, or narrow down by batch, branch or campus."
                />
              ) : alumni.length === 0 ? (
                <EmptyState
                  icon={<Glyph name="network" size={44} className="mx-auto" />}
                  title="No one matches that"
                  description="Try a shorter name or fewer filters."
                  action={
                    <button type="button" onClick={handleClearResults} className="btn-gl mt-4">
                      Clear search
                    </button>
                  }
                />
              ) : (
                <>
                  {(() => {
                    const filteredAlumni = getFilteredAlumni();

                    return (
                      <>
                        {filteredAlumni.length === 0 ? (
                          <EmptyState
                            icon={<Glyph name="network" size={44} className="mx-auto" />}
                            title="No one matches these filters"
                            description="Loosen a filter or two and try again."
                            action={
                              <button type="button" onClick={handleClearResults} className="btn-gl">
                                Clear all filters
                              </button>
                            }
                          />
                        ) : (
                          <>
                            <div className="mb-4 flex items-baseline justify-between gap-2">
                              <h2 className="dash-h2">{HEADINGS[filters.roleFilter] ?? "People"}</h2>
                              <span className="text-[13px] text-muted-foreground">
                                {filteredAlumni.length} shown
                              </span>
                            </div>
                            {/* Alumni Grid */}
                            {/* Keyed on the page so paging re-runs the
                                cascade rather than swapping cards silently. */}
                            <div
                              key={currentPage}
                              className="grid grid-cols-[repeat(auto-fill,minmax(232px,1fr))] gap-4 mb-6"
                            >
                              {filteredAlumni.map((alumnus, index) => (
                                <AlumniCard
                                  key={alumnus._id}
                                  alumni={alumnus}
                                  index={index}
                                  onConnect={handleConnect}
                                  onMessage={handleMessage}
                                  onClick={() =>
                                    navigate(
                                      `/dashboard/alumni/${alumnus.user._id}`
                                    )
                                  }
                                />
                              ))}
                            </div>

                            {/* Pagination */}
                            <div className="pb-24 md:pb-0">
                              <SmartPagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                              />
                            </div>
                          </>
                        )}
                      </>
                    );
                  })()}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlumniDirectory;
