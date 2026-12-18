import { useQuery } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";
import { PreloadLink } from "@/components/PreloadLink";
import PostCard from "@/components/posts/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { PostRecord } from "@/lib/posts";

const LIMIT = 5;

const RowSkeleton = () => (
  <div className="space-y-2.5 border-b border-border py-5">
    <div className="flex items-center gap-3">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-full" />
  </div>
);

export const RecentPostsCard = () => {
  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: ["posts", "recent", LIMIT],
    queryFn: async (): Promise<PostRecord[]> => {
      const { data } = await api.get(`/posts?page=1&limit=${LIMIT}`);
      return data?.data?.posts ?? [];
    },
    staleTime: 60 * 1000,
  });

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
        <h2 className="dash-h2">Community</h2>
        <PreloadLink
          to="/dashboard/posts"
          className="shrink-0 text-[13px] font-bold text-foreground underline-offset-4 hover:underline"
        >
          View all
        </PreloadLink>
      </div>

      <div>
        {isLoading ? (
          <div>
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        ) : isError || posts.length === 0 ? (
          <div className="py-10 text-center">
            <MessagesSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
            <h3 className="text-[15px] font-extrabold text-foreground">
              {isError ? "Couldn't load posts" : "No posts yet"}
            </h3>
            <p className="mt-1 text-body-sm text-muted-foreground">
              {isError
                ? "Try again in a moment."
                : "Be the first to share an update with the alumni network."}
            </p>
          </div>
        ) : (
          <div>
            {posts.map((post, index) => (
              <PostCard key={post._id} context="feed" post={post} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentPostsCard;
