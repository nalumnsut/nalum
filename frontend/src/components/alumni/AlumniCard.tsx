import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin } from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import { ConnectionButton } from "@/components/ui/ConnectionButton";
import type { AlumniProfile } from "@/hooks/useAlumniDirectory";
import { SPRING, blockEntrance } from "@/lib/motion";
import { BRANCH_ABBREVIATIONS } from "@/constants/branches";

interface AlumniCardProps {
  alumni: AlumniProfile;
  onConnect: (userId: string, message?: string) => void;
  /** Opens the conversation with a connected person. */
  onMessage?: (userId: string) => void;
  onClick: () => void;
  /** Position in the grid — staggers this card's entrance behind the last. */
  index?: number;
}

// Small role marks for the badge in the card's corner.
const ROLE_ICON: Record<string, string> = {
  Alumni: "M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5",
  Student:
    "M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z",
  Faculty: "M12 3l9 4-9 4-9-4zM7 9.5V15c2.8 2 7.2 2 10 0V9.5",
};

const yearMark = (batch?: string) => (batch ? `’${String(batch).slice(-2)}` : "");

/** "CSE ’20", "Student · Class of 2027", "Faculty · Applied Mathematics". */
const classLabelFor = (alumni: AlumniProfile, role: string) => {
  const branch = alumni.branch ? BRANCH_ABBREVIATIONS[alumni.branch] || alumni.branch : "";
  if (role === "Student") {
    return alumni.batch ? `Student · Class of ${alumni.batch}` : "Student";
  }
  if (role === "Faculty") {
    return alumni.department ? `Faculty · ${alumni.department}` : "Faculty";
  }
  return [branch, yearMark(alumni.batch)].filter(Boolean).join(" ") || "Alumni";
};

// Directory card, after the approved mock: avatar and role badge, name and
// class line, then branch / work / campus rows and skills, then one
// connection control pinned to the bottom so every card in a row lines up.
export const AlumniCard = ({
  alumni,
  onConnect,
  onMessage,
  onClick,
  index = 0,
}: AlumniCardProps) => {
  const role =
    alumni.user.role === "student"
      ? "Student"
      : alumni.user.role === "faculty"
        ? "Faculty"
        : "Alumni";
  const place = alumni.branch || alumni.department;
  const skills = (alumni.skills ?? []).filter(Boolean).slice(0, 3);

  return (
    <motion.article
      {...blockEntrance(index)}
      transition={SPRING}
      className="dash-card dash-card-hover flex h-full min-w-0 flex-col gap-3.5 p-5"
    >
      {/* Header: big avatar beside the name, class and role. */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onClick}
          tabIndex={-1}
          aria-hidden="true"
          className="shrink-0 rounded-full transition-transform duration-150 hover:scale-[1.03]"
        >
          <UserAvatar
            src={alumni.profile_picture}
            name={alumni.user.name}
            size="lg"
            className="!h-16 !w-16 !text-[20px]"
          />
        </button>
        <div className="min-w-0 flex-1">
          <button type="button" onClick={onClick} className="block max-w-full text-left">
            <span className="line-clamp-2 text-[16.5px] font-extrabold leading-tight tracking-[-0.015em] text-foreground [overflow-wrap:anywhere] hover:underline">
              {alumni.user.name}
            </span>
          </button>
          <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
            {classLabelFor(alumni, role)}
          </span>
          <span className="tag mt-1.5 !h-[22px] !px-2 !text-[11px]">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={ROLE_ICON[role]} />
            </svg>
            {role}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 border-t border-[var(--g-hair)] pt-3 text-[13px]">
        {place && (
          <span className="flex min-w-0 items-start gap-2.5" title={place}>
            <GraduationCap className="mt-px h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden="true" />
            <span className="min-w-0 truncate">{place}</span>
          </span>
        )}
        {(alumni.current_role || alumni.current_company) && (
          <span className="flex min-w-0 items-start gap-2.5">
            <Briefcase className="mt-px h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden="true" />
            <span className="min-w-0">
              {alumni.current_role && (
                <span className="block truncate font-bold">{alumni.current_role}</span>
              )}
              {alumni.current_company && (
                <span className="block truncate text-muted-foreground">
                  {alumni.current_company}
                </span>
              )}
            </span>
          </span>
        )}
        {alumni.campus && (
          <span className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden="true" />
            {alumni.campus}
          </span>
        )}
        {skills.length > 0 && (
          <span className="mt-0.5 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span key={skill} className="tag">
                {skill}
              </span>
            ))}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <ConnectionButton
          status={alumni.connectionStatus}
          userId={alumni.user._id}
          onConnect={onConnect}
          onMessage={onMessage}
          fullWidth
          recipientName={alumni.user.name}
        />
      </div>
    </motion.article>
  );
};
