import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  GraduationCap,
  Globe,
  Heart,
  LucideIcon,
  MessageSquare,
  Pencil,
  Share2,
  ThumbsUp,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import PostImages from "@/components/posts/PostImages";
import PostMarkdown from "@/components/posts/PostMarkdown";
import UserAvatar from "@/components/UserAvatar";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useTrackPostView } from "@/hooks/useTrackPostView";
import {
  CARD_TAP,
  EXIT_BLOCK,
  SPRING,
  SPRING_POP,
  blockEntrance,
} from "@/lib/motion";
import {
  PostRecord,
  PostStatus,
  PostVisibility,
  VISIBILITY_LABELS,
  getPostImageUrl,
  isPostPinned,
  likeIds,
} from "@/lib/posts";
import { cn } from "@/lib/utils";

const STATUS_PILL: Record<
  PostStatus,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "bg-success-subtle text-success",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-warning-subtle text-warning",
  },
  rejected: {
    label: "Rejected",
    icon: AlertTriangle,
    className: "bg-primary-subtle text-primary-subtle-foreground",
  },
};

const AUDIENCE_ICON: Record<PostVisibility, LucideIcon> = {
  everyone: Globe,
  alumni: Users,
  students: GraduationCap,
};

export type PostCardContext = "feed" | "my-posts" | "admin";

export interface PostCardAction {
  label: string;
  icon: LucideIcon;
  onClick: (post: PostRecord) => void;
}

interface PostCardProps {
  post: PostRecord;
  context: PostCardContext;
  index?: number;
  onTagClick?: (tag: string) => void;
  onDelete?: (post: PostRecord) => void;
  primaryAction?: PostCardAction;
  secondaryAction?: PostCardAction;
  isHighlighted?: boolean;
}

export const PostCard = ({
  post,
  context,
  index = 0,
  onTagClick,
  onDelete,
  primaryAction,
  secondaryAction,
  isHighlighted = false,
}: PostCardProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const cardRef = useRef<HTMLElement>(null);

  const [likes, setLikes] = useState<string[]>(likeIds(post));
  const [likePending, setLikePending] = useState(false);

  // A card can survive a feed refetch or be recreated from React Query's
  // cached post object after navigation. Keep the optimistic local copy in
  // step with the latest server-backed prop instead of treating the first
  // render as the permanent source of truth.
  useEffect(() => {
    setLikes(likeIds(post));
  }, [post]);

  const liked = !!user?.id && likes.includes(user.id);
  const isOwner = !!user?.id && post.userId?._id === user.id;

  useTrackPostView(cardRef, post._id, isOwner || context !== "feed");

  const comments = post.commentCount ?? 0;
  const status: PostStatus = post.status || "pending";
  const rejected = status === "rejected";
  const isAdminPost = post.userId?.role === "admin";
  const pinned = isPostPinned(post);
  const clickable = context === "feed";
  const visibility: PostVisibility = post.visibility || "everyone";
  const AudienceIcon = AUDIENCE_ICON[visibility];

  const attachmentUrls = (post.images || []).map(getPostImageUrl);

  const toggleLike = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (likePending || !user?.id) return;

    const previous = likes;
    setLikePending(true);
    setLikes(liked ? likes.filter((id) => id !== user.id) : [...likes, user.id]);

    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      if (data.success && Array.isArray(data.likes)) {
        setLikes(data.likes);
        // Recent posts are cached across route changes. Mark every posts query
        // stale so a remounted card cannot resurrect its pre-like payload.
        void queryClient.invalidateQueries({ queryKey: ["posts"] });
      }
    } catch (error) {
      console.error("Error liking post:", error);
      setLikes(previous);
    } finally {
      setLikePending(false);
    }
  };

  const share = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const url = `${window.location.origin}/dashboard/posts/${post._id}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url });
        return;
      } catch {
        return; // sheet dismissed
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const openPost = () => navigate(`/dashboard/posts/${post._id}`);

  const statusPill = STATUS_PILL[status];
  const StatusIcon = statusPill.icon;

  const dateLabel =
    context === "feed"
      ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })
      : new Date(post.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });

  const author = post.userId;
  const metaParts = [
    [author?.branch, author?.batch ? `’${String(author.batch).slice(-2)}` : null]
      .filter(Boolean)
      .join(" "),
    author?.current_role
      ? author.current_company
        ? `${author.current_role} at ${author.current_company}`
        : author.current_role
      : null,
    dateLabel,
  ].filter(Boolean);
  const metaLine = metaParts.join(" · ");

  return (
    <motion.article
      ref={cardRef}
      id={`post-${post._id}`}
      role={clickable ? "link" : undefined}
      tabIndex={clickable ? 0 : undefined}
      {...blockEntrance(index)}
      whileTap={clickable ? CARD_TAP : undefined}
      exit={context !== "feed" ? EXIT_BLOCK : undefined}
      transition={SPRING}
      layout={context !== "feed"}
      onClick={clickable ? openPost : undefined}
      onKeyDown={
        clickable
          ? (event) => event.key === "Enter" && openPost()
          : undefined
      }
      className={cn(
        "border-b border-border py-5 transition-colors",
        rejected && context !== "feed" && "bg-secondary/60 px-4",
        clickable && "cursor-pointer",
        isHighlighted && "animate-blink-twice bg-primary-subtle/40"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            src={author?.profile_picture || undefined}
            name={author?.name ?? "Unknown user"}
            className="!h-10 !w-10 !text-[13px]"
          />
          <p className="min-w-0 text-[13.5px] leading-snug">
            <span className="font-bold text-foreground">
              {author?.name ?? "Unknown user"}
            </span>
            <span className="block truncate text-[12.5px] text-muted-foreground">
              {metaLine}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {pinned && (
            <span className="inline-flex h-6 items-center rounded-full bg-primary-subtle px-2.5 text-[12px] font-bold text-primary-subtle-foreground">
              Pinned
            </span>
          )}
          {context !== "feed" && (
            <span
              className={cn(
                "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-bold uppercase tracking-wide",
                statusPill.className
              )}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {statusPill.label}
            </span>
          )}
        </div>
      </div>

      <h3 className="mt-3 line-clamp-2 break-words text-[16px] font-extrabold leading-snug tracking-tight text-foreground">
        {post.title}
      </h3>

      <div className={cn("mt-1.5 max-w-[680px] text-[14px] text-muted-foreground", !isAdminPost && "line-clamp-4")}>
        <PostMarkdown content={post.content} attachments={attachmentUrls} compact />
      </div>

      {post.images && post.images.length > 0 && (
        <div className="mt-3 max-w-md">
          <PostImages images={post.images} alt={post.title} />
        </div>
      )}

      {rejected && context !== "feed" && (
        <div className="mt-3 rounded-[14px] bg-primary-subtle p-3.5">
          <p className="mb-1 text-label-md text-foreground">Reviewer Feedback:</p>
          <p className="text-body-sm text-muted-foreground">
            {post.rejection_reason ||
              "No specific reason was given. Review the community guidelines and resubmit."}
          </p>
        </div>
      )}

      {(post.tags || []).length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.tags!.map((tag) =>
            onTagClick ? (
              <motion.button
                key={tag}
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING}
                onClick={(event) => {
                  event.stopPropagation();
                  onTagClick(tag);
                }}
                className="tag transition-colors hover:bg-primary-subtle hover:text-primary-subtle-foreground"
              >
                {tag}
              </motion.button>
            ) : (
              <span key={tag} className="tag">
                {tag}
              </span>
            )
          )}
        </div>
      )}

      {context === "admin" && (
        <div className="mt-3 flex flex-wrap items-center gap-5 text-[13px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-primary" />
            <span>Views:</span>
            <span className="font-semibold text-foreground">{post.view_count || 0}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Flag className="h-4 w-4" />
            <span>Reports:</span>
            <span
              className={cn(
                "font-semibold",
                (post.report_count ?? 0) > 0 ? "text-destructive" : "text-foreground"
              )}
            >
              {post.report_count ?? 0}
            </span>
          </div>
        </div>
      )}

      {context === "feed" && (
        <div className="-ml-2.5 mt-2 flex items-center gap-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING}
            onClick={toggleLike}
            aria-pressed={liked}
            aria-label={liked ? "Remove upvote" : "Upvote post"}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold transition-colors",
              liked
                ? "text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <motion.span
              key={String(liked)}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={SPRING_POP}
              className="flex"
            >
              <ThumbsUp className={cn("h-[15px] w-[15px]", liked && "fill-current")} />
            </motion.span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={likes.length}
                initial={{ opacity: 0, y: liked ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: liked ? -6 : 6 }}
                transition={{ duration: 0.15 }}
              >
                {likes.length}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING}
            onClick={(event) => {
              event.stopPropagation();
              openPost();
            }}
            className="flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <MessageSquare className="h-[15px] w-[15px]" />
            {comments}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING}
            onClick={share}
            className="ml-auto flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Share2 className="h-[15px] w-[15px]" />
            <span className="hidden sm:inline">Share</span>
          </motion.button>
        </div>
      )}

      {context === "my-posts" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {status === "approved" ? (
            <div className="flex items-center gap-5 text-body-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Heart className="h-4 w-4" />
                {likes.length}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4" />
                {comments}
              </span>
            </div>
          ) : status === "pending" ? (
            <p className="text-body-sm italic text-muted-foreground">
              Reviewing… an administrator will publish this shortly.
            </p>
          ) : (
            <span />
          )}

          <div className="flex shrink-0 items-center gap-2">
            {status === "approved" && (
              <Button
                variant="outline"
                onClick={openPost}
                className="btn-gl"
              >
                View Post
              </Button>
            )}

            <Button
              variant="ghost"
              onClick={() => navigate(`/dashboard/posts/${post._id}/edit`)}
              className={cn(
                "gap-1.5 rounded-full text-[13px] font-semibold",
                rejected
                  ? "btn-gl"
                  : "px-3 text-muted-foreground hover:text-foreground"
              )}
            >
              <Pencil className="h-4 w-4" />
              {rejected ? "Edit & Resubmit" : "Edit"}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label={status === "pending" ? "Withdraw post" : "Delete post"}
              title={status === "pending" ? "Withdraw post" : "Delete post"}
              onClick={() => onDelete?.(post)}
              className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {context === "admin" && (primaryAction || secondaryAction) && (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2">
            {primaryAction && (
              <Button
                onClick={() => primaryAction.onClick(post)}
                className="btn-ink"
              >
                <primaryAction.icon className="mr-1 h-4 w-4" />
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                onClick={() => secondaryAction.onClick(post)}
                variant="destructive"
                className="rounded-full px-4"
              >
                <secondaryAction.icon className="mr-1 h-4 w-4" />
                {secondaryAction.label}
              </Button>
            )}
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-body-sm text-muted-foreground">
            <AudienceIcon className="h-3.5 w-3.5" />
            Visible to: {VISIBILITY_LABELS[visibility]}
          </div>
        </div>
      )}
    </motion.article>
  );
};

export default PostCard;
