import StickyRail from "@/components/dashboard/StickyRail";
import { ComponentType, ReactNode, useState } from "react";
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Link2,
  Check,
  Globe,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";
import XIcon from "@/components/icons/XIcon";

/**
 * The read-only profile surface, shared by "My Profile" (showProfile) and the
 * public "Alumni Profile" (viewProfile). Both render identical content; only
 * the header actions and the page heading differ, so those come in as props.
 *
 * Deviations from the Stitch mockup, all driven by the Profile schema:
 * cover photo, Involvement chips, per-role location/description and the
 * multi-entry Education list have no backing data, so the hero drops the
 * banner entirely and Education collapses to the single NSUT record every
 * profile carries.
 */

export interface ProfileViewData {
  user: {
    _id?: string;
    name: string;
    email: string;
    role?: string;
  };
  batch?: string;
  branch?: string;
  department?: string;
  campus?: string;
  bio?: string;
  current_company?: string;
  current_role?: string;
  profile_picture?: string;
  location?: {
    city?: string;
    country?: string;
  };
  social_media?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    personal_website?: string;
  };
  skills?: string[];
  experience?: Array<{
    company: string;
    role: string;
    duration: string;
  }>;
}

interface ProfileViewProps {
  profile: ProfileViewData;
  /** Back link above the hero card. */
  backLabel: string;
  onBack: () => void;
  /** Optional page heading rendered between the back link and the hero. */
  heading?: { title: string; subtitle?: string };
  /** Buttons in the hero's action slot (Message / Connect / Edit Profile). */
  actions?: ReactNode;
  /** Shown in place of the About card when the viewer owns an empty profile. */
  bioFallback?: ReactNode;
  /** Own profile: shows a copy-link button next to the actions. */
  isOwn?: boolean;
  /** Extra sections appended below the grid (e.g. My Posts). */
  children?: ReactNode;
}

const SectionBlock = ({
  title,
  first = false,
  children,
}: {
  title: string;
  first?: boolean;
  children: ReactNode;
}) => (
  <section className={first ? "" : "border-t border-[var(--g-hair)] pt-6"}>
    <h3 className="dash-h2 mb-3">{title}</h3>
    {children}
  </section>
);

const RoleRow = ({
  title,
  org,
  meta,
  current,
}: {
  title: string;
  org?: string;
  meta?: string;
  current?: boolean;
}) => (
  <li className="flex items-start gap-3.5">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--g-tonal)] text-[15px] font-extrabold text-foreground">
      {(org || title || "?").trim().charAt(0).toUpperCase()}
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[15px] font-extrabold leading-snug [overflow-wrap:anywhere]">
          {title}
        </p>
        {current && <span className="tag">Current</span>}
      </div>
      {org && (
        <p className="text-[13.5px] [overflow-wrap:anywhere]">{org}</p>
      )}
      {meta && <p className="text-[12.5px] text-muted-foreground">{meta}</p>}
    </div>
  </li>
);

// The schema lowercases city/country on write, so they need re-casing here.
const titleCase = (value?: string) =>
  value
    ? value
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "";

const formatLocation = (location?: { city?: string; country?: string }) =>
  [titleCase(location?.city), titleCase(location?.country)]
    .filter(Boolean)
    .join(", ");

// linkedin.com/in/evance reads better than the full https:// URL in the
// contact list, matching the mockup.
const prettyUrl = (url: string) =>
  url.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");

const ContactRow = ({
  icon: Icon,
  label,
  href,
  isEmail = false,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  href: string;
  isEmail?: boolean;
}) => (
  <li>
    <a
      href={href}
      target={isEmail ? undefined : "_blank"}
      rel="noopener noreferrer"
      className="flex items-center gap-2.5 text-muted-foreground hover:text-foreground transition-colors"
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="text-[13px] truncate">{label}</span>
    </a>
  </li>
);

const ProfileView = ({
  profile,
  backLabel,
  onBack,
  heading,
  actions,
  bioFallback,
  isOwn = false,
  children,
}: ProfileViewProps) => {
  const [expandedBio, setExpandedBio] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try {
      // Always share the public address (/dashboard/alumni/:id). Your own
      // page lives at /dashboard/profile, which shows whoever opens it.
      const id = profile.user._id;
      await navigator.clipboard.writeText(
        id ? `${window.location.origin}/dashboard/alumni/${id}` : window.location.href,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  const social = profile.social_media ?? {};
  const skills = profile.skills ?? [];
  const experience = profile.experience ?? [];
  const locationLabel = formatLocation(profile.location);

  const headline =
    profile.current_role && profile.current_company
      ? `${profile.current_role} at ${profile.current_company}`
      : profile.current_role || profile.current_company || "";

  const classLabel = profile.user.role === "faculty" ? "" : profile.batch || "";
  const departmentLabel = profile.department || "";

  const hasCurrentPosition = Boolean(
    profile.current_role || profile.current_company,
  );

  // The current role is usually *also* an entry in the experience array (with a
  // "… - Present" duration). Pull that entry out so it renders once — in the
  // highlighted panel — and reuse its duration there.
  const norm = (value?: string) => (value ?? "").trim().toLowerCase();
  const currentMatchIndex = hasCurrentPosition
    ? experience.findIndex(
        (exp) =>
          norm(exp.company) === norm(profile.current_company) &&
          norm(exp.role) === norm(profile.current_role),
      )
    : -1;

  const currentDuration =
    currentMatchIndex >= 0 ? experience[currentMatchIndex].duration : "";
  const pastExperience =
    currentMatchIndex >= 0
      ? experience.filter((_, i) => i !== currentMatchIndex)
      : experience;

  const hasContact = Boolean(
    profile.user.email ||
      social.linkedin ||
      social.github ||
      social.twitter ||
      social.personal_website,
  );

  const bio = profile.bio ?? "";
  const longBio = bio.length > 320;
  const metaParts = [
    [classLabel && `Class of ${classLabel}`, departmentLabel || profile.branch]
      .filter(Boolean)
      .join(" · "),
  ].filter(Boolean);
  const showEducation =
    Boolean(
      profile.branch || profile.department || profile.batch || profile.campus,
    ) && profile.user.role !== "faculty";

  const sideCard = (
    <StickyRail className="self-start">
     <div className="space-y-5 dash-card p-5">
      {skills.length > 0 && (
        <div>
          <h3 className="dash-h2 mb-3">Skills</h3>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span key={skill} className="tag max-w-full break-words">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
      {hasContact && (
        <div className={skills.length > 0 ? "border-t border-[var(--g-hair)] pt-5" : ""}>
          <h3 className="dash-h2 mb-3">Links</h3>
          <ul className="space-y-2.5">
            {profile.user.email && (
              <ContactRow icon={Mail} label={profile.user.email} href={`mailto:${profile.user.email}`} isEmail />
            )}
            {social.linkedin && (
              <ContactRow icon={Linkedin} label={prettyUrl(social.linkedin)} href={social.linkedin} />
            )}
            {social.github && (
              <ContactRow icon={Github} label={prettyUrl(social.github)} href={social.github} />
            )}
            {social.twitter && (
              <ContactRow icon={XIcon} label={prettyUrl(social.twitter)} href={social.twitter} />
            )}
            {social.personal_website && (
              <ContactRow icon={Globe} label={prettyUrl(social.personal_website)} href={social.personal_website} />
            )}
          </ul>
        </div>
      )}
      {(profile.campus || locationLabel) && (
        <div
          className={
            skills.length > 0 || hasContact ? "border-t border-[var(--g-hair)] pt-5" : ""
          }
        >
          <h3 className="dash-h2 mb-3">Campus</h3>
          <div className="space-y-2 text-[13px] text-muted-foreground">
            {profile.campus && (
              <p className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 shrink-0" />
                {profile.campus}
              </p>
            )}
            {locationLabel && (
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0" />
                {locationLabel}
              </p>
            )}
          </div>
        </div>
      )}
     </div>
    </StickyRail>
  );
  const hasSide =
    skills.length > 0 || hasContact || Boolean(profile.campus || locationLabel);

  return (
    <div className="animate-in fade-in duration-300 text-foreground pb-8">
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="h-8 -ml-3 px-3 text-[13px] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          {backLabel}
        </Button>

        {heading && (
          <div>
            <h1 className="dash-h1">{heading.title}</h1>
            {heading.subtitle && <p className="dash-sub">{heading.subtitle}</p>}
          </div>
        )}

        {/* Header, unboxed */}
        <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
          <UserAvatar
            src={profile.profile_picture}
            name={profile.user.name}
            size="xl"
            className="!h-24 !w-24 !text-[30px] shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h2 className="dash-h1 [overflow-wrap:anywhere]">{profile.user.name}</h2>
            {(headline || metaParts.length > 0) && (
              <p className="mt-1 text-[15px] [overflow-wrap:anywhere]">
                {headline || metaParts[0]}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground sm:justify-start">
              {headline && metaParts[0] && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {metaParts[0]}
                </span>
              )}
              {profile.campus && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" />
                  {profile.campus}
                </span>
              )}
              {locationLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {locationLabel}
                </span>
              )}
            </div>
          </div>
          {(actions || isOwn) && (
            <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
              {actions}
              {isOwn && profile.user._id && (
                <Button
                  type="button"
                  onClick={copyLink}
                  className="btn-gl btn-icon"
                  aria-label="Copy profile link"
                  title="Copy profile link"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                </Button>
              )}
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-6">
            {bio ? (
              <SectionBlock title="About" first>
                <p
                  className={`break-words whitespace-pre-line text-[14px] leading-relaxed text-foreground/85 ${
                    longBio && !expandedBio ? "line-clamp-5" : ""
                  }`}
                >
                  {bio}
                </p>
                {longBio && (
                  <button
                    type="button"
                    onClick={() => setExpandedBio((v) => !v)}
                    className="mt-1.5 text-[13px] font-bold hover:underline"
                  >
                    {expandedBio ? "Show less" : "Show more"}
                  </button>
                )}
              </SectionBlock>
            ) : (
              bioFallback
            )}

            {/* Phone: rail sits after About */}
            {hasSide && <div className="lg:hidden">{sideCard}</div>}

            {(hasCurrentPosition || pastExperience.length > 0) && (
              <SectionBlock title="Experience" first={!bio && !bioFallback}>
                <ul className="space-y-5">
                  {hasCurrentPosition && (
                    <RoleRow
                      title={profile.current_role || profile.current_company || ""}
                      org={profile.current_role ? profile.current_company : undefined}
                      meta={currentDuration || undefined}
                      current
                    />
                  )}
                  {pastExperience.map((exp, index) => (
                    <RoleRow
                      key={`${exp.company}-${exp.role}-${index}`}
                      title={exp.role || exp.company || "—"}
                      org={exp.role ? exp.company : undefined}
                      meta={exp.duration || undefined}
                    />
                  ))}
                </ul>
              </SectionBlock>
            )}

            {showEducation && (
              <SectionBlock title="Education">
                <ul>
                  <RoleRow
                    title={profile.department || profile.branch || "Netaji Subhas University of Technology"}
                    org={
                      profile.department || profile.branch
                        ? "Netaji Subhas University of Technology"
                        : undefined
                    }
                    meta={[profile.campus, classLabel].filter(Boolean).join(" · ") || undefined}
                  />
                </ul>
              </SectionBlock>
            )}
          </div>

          {hasSide && <div className="hidden lg:block">{sideCard}</div>}
        </div>

        {children}
      </div>
    </div>
  );
};

export default ProfileView;
