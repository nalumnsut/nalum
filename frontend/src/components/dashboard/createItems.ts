import { CalendarPlus, HelpCircle, PenLine } from "lucide-react";

/** Everything "Create" can make. Shared by the Home menu and the phone sheet. */
export const CREATE_ITEMS = [
  {
    to: "/dashboard/posts/new",
    icon: PenLine,
    label: "Write a post",
    hint: "An update, an opening or a question",
  },
  {
    to: "/dashboard/host-event",
    icon: CalendarPlus,
    label: "Host an event",
    hint: "Sent to the Alumni Cell for approval",
  },
  {
    to: "/dashboard/queries",
    icon: HelpCircle,
    label: "Ask the help desk",
    hint: "A question for the alumni office",
  },
] as const;
