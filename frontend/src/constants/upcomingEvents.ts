export interface UpcomingEvent {
  id: string;
  title: string;
  description: string;
  /** ISO timestamps with the IST offset, so visitors abroad see the right day. */
  startsAt: string;
  /** The event drops off the home page after this. */
  endsAt: string;
  /** Leave these out until confirmed; the page says "To be announced". */
  time?: string;
  venue?: string;
  registrationUrl?: string;
}

export const UPCOMING_EVENTS: UpcomingEvent[] = [
  {
    id: "alumni-meet-2026",
    title: "Alumni Meet 2026",
    description:
      "Open to all batches, with a felicitation ceremony for the Silver Jubilee batch of 2001.",
    startsAt: "2026-12-23T12:00:00+05:30",
    endsAt: "2026-12-23T23:59:59+05:30",
    time: "12:00 PM onwards",
    venue: "APJ 11, NSUT, Sector 3, Dwarka, New Delhi",
    registrationUrl: "https://forms.gle/mq9J91WQ6Nd5cddC6",
  },
];
