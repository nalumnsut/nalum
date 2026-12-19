import { CalendarPlus, HelpCircle, LucideIcon, PenLine } from "lucide-react";
import { canCreatePosts, canHostEvents } from "@/lib/permissions";

interface CreateItem {
  to: string;
  icon: LucideIcon;
  label: string;
  hint: string;
  /** Roles that may use it. Left out when everyone can. */
  allowed?: (role?: string) => boolean;
}

const CREATE_ITEMS: CreateItem[] = [
  {
    to: "/dashboard/posts/new",
    icon: PenLine,
    label: "Write a post",
    hint: "An update, an opening or a question",
    allowed: canCreatePosts,
  },
  {
    to: "/dashboard/host-event",
    icon: CalendarPlus,
    label: "Host an event",
    hint: "Sent to the Alumni Cell for approval",
    allowed: canHostEvents,
  },
  {
    to: "/dashboard/queries",
    icon: HelpCircle,
    label: "Ask the help desk",
    hint: "A question for the alumni office",
  },
];

/** What "Create" offers this role. Shared by the Home menu and the phone sheet. */
export const createItemsFor = (role?: string) =>
  CREATE_ITEMS.filter((item) => !item.allowed || item.allowed(role));
