import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserAvatar from "@/components/UserAvatar";
import api from "@/lib/api";
import { EventTiming } from "@/lib/events";
import { cn } from "@/lib/utils";

/** Relative-time pill: "Live now", "Tomorrow", "In 3 days", "Ended". */
export const TimingChip = ({
  timing,
  className,
}: {
  timing: EventTiming | null;
  className?: string;
}) => {
  if (!timing) return null;
  const emphasised = timing.tone === "live" || timing.tone === "soon";
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-semibold",
        emphasised
          ? "bg-primary-subtle text-primary-subtle-foreground"
          : "bg-[var(--g-field)] text-[var(--g-text2)]",
        className,
      )}
    >
      {timing.tone === "live" && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
      )}
      {timing.label}
    </span>
  );
};

export interface HostProfile {
  name: string;
  picture?: string;
  line?: string;
}

/** Loads the host's public profile; degrades to just the stored name. */
export const useHostProfile = (userId?: string, fallbackName?: string) => {
  const [host, setHost] = useState<HostProfile | null>(
    fallbackName ? { name: fallbackName } : null,
  );

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    api
      .get(`/profile/user/${userId}`)
      .then((res) => {
        const p = res.data?.profile;
        if (cancelled || !p) return;
        const job = [p.current_role, p.current_company].filter(Boolean).join(" at ");
        const klass = [p.branch, p.batch && `'${String(p.batch).slice(-2)}`]
          .filter(Boolean)
          .join(" ");
        setHost({
          name: p.user?.name || fallbackName || "Host",
          picture: p.profile_picture,
          line: [job, klass].filter(Boolean).join(" · ") || undefined,
        });
      })
      .catch(() => {
        /* keep the fallback name */
      });
    return () => {
      cancelled = true;
    };
  }, [userId, fallbackName]);

  return host;
};

/** Publisher block for the detail page: avatar, name, one-line context. */
export const HostBlock = ({
  userId,
  name,
  action,
}: {
  userId?: string;
  name?: string;
  action?: React.ReactNode;
}) => {
  const host = useHostProfile(userId, name);
  if (!host) return null;
  const body = (
    <>
      <UserAvatar src={host.picture} name={host.name} size="lg" className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="dash-label">Hosted by</div>
        <div className="mt-0.5 truncate text-[15px] font-extrabold leading-tight">
          {host.name}
        </div>
        {host.line && (
          <div className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">
            {host.line}
          </div>
        )}
      </div>
    </>
  );
  return (
    <div className="flex items-center gap-3">
      {userId ? (
        <Link
          to={`/dashboard/alumni/${userId}`}
          className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl transition-opacity hover:opacity-80"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}
      {action}
    </div>
  );
};
