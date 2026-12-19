import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/motion";
import CommunityPostsPanel from "@/components/posts/CommunityPostsPanel";
import MyPostsPanel from "@/components/posts/MyPostsPanel";
import { useAuth } from "@/context/AuthContext";
import { canCreatePosts } from "@/lib/permissions";
import { DURATION, SPRING, popVariants, switchVariants } from "@/lib/motion";

type Tab = "all" | "my";

const TAB_OPTIONS: readonly { value: Tab; label: string }[] = [
  { value: "all", label: "Community" },
  { value: "my", label: "My posts" },
];

export default function Posts() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Only alumni, faculty (and admins) can publish, so only they get the My Posts half.
  const canPost = canCreatePosts(user?.role);
  const tab: Tab = canPost && searchParams.get("tab") === "my" ? "my" : "all";

  const setTab = (next: Tab) => {
    const params = new URLSearchParams(searchParams);
    if (next === "my") params.set("tab", "my");
    else params.delete("tab");
    setSearchParams(params, { replace: true });
  };

  const createButton = canPost ? (
    <Link to="/dashboard/posts/new" className="hidden sm:block">
      <Button className="btn-ink gap-2">
        <PenSquare className="h-4 w-4" />
        New post
      </Button>
    </Link>
  ) : undefined;

  return (
    // No page-level wrapper animation: the header's fade and the panel's own
    // entrance below already cover the page, and stacking a third rise on top
    // of them just moves the same pixels twice.
    <div className="text-foreground">
      <div className="pb-10">
        {/* Header — the title block is keyed on the tab so the heading and its
            description cross-fade together with the panel below, rather than
            the words changing under a stationary toggle. */}
        <FadeIn className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: DURATION.fast }}
            >
              <h1 className="dash-h1 mb-1">
                {tab === "my" ? "My posts" : "Community"}
              </h1>
              <p className="dash-sub">
                {tab === "my"
                  ? "Manage your contributions to the alumni network."
                  : "Insights and discussions from the network."}
              </p>
            </motion.div>
          </AnimatePresence>

          {canPost && (
            <div role="tablist" aria-label="Post view" className="segmented self-start">
              {TAB_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={tab === option.value}
                  onClick={() => setTab(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </FadeIn>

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
          >
            {tab === "my" ? (
              <MyPostsPanel action={createButton} />
            ) : (
              <CommunityPostsPanel
                initialTag={searchParams.get("tag") || ""}
                action={createButton}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile compose shortcut */}
      {/* Phone: the tab bar's + button covers creating, so no floating button here. */}
    </div>
  );
}
