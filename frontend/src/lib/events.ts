import type { GlyphName } from "@/components/dashboard/Glyph";

// Shared shape + formatting helpers for the dashboard Events surfaces
// (listing, detail page, My Events panel, host form).

export interface EventRecord {
  _id: string;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location: string;
  event_type: string;
  image_url?: string;
  registration_link?: string;
  max_participants?: number;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  likes: number;
  /** User id of the host (unpopulated ObjectId string). */
  created_by?: string;
  creator_name?: string;
  creator_email?: string;
  /** Only present on /events/my/events — the public listing omits it. */
  status?: string;
  rejection_reason?: string;
  createdAt: string;
}

export const formatEventDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const formatEventDateLong = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

// The host form writes "HH:mm" (24h) via <input type="time">, but older rows
// hold an already-formatted 12h string — pass those through untouched rather
// than appending a second meridiem.
export const formatEventTime = (time?: string) => {
  if (!time) return "";
  if (/[ap]\.?m\.?/i.test(time)) return time.trim();

  const [rawHours, rawMinutes] = time.split(":");
  const hours = Number(rawHours);
  if (Number.isNaN(hours) || !rawMinutes) return time;

  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${rawMinutes.slice(0, 2)} ${suffix}`;
};

/** "Oct 15, 2024 • 7:00 PM" — the one-line stamp used on cards and rows. */
export const formatEventWhen = (dateStr: string, time?: string) => {
  const date = formatEventDate(dateStr);
  const at = formatEventTime(time);
  return at ? `${date} • ${at}` : date;
};

// Users routinely type "example.com" into the link fields; without a scheme the
// browser resolves it relative to the dashboard.
export const ensureUrlProtocol = (url: string) => {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
};

/** The model has no online flag, so read it from the venue text. */
export const isOnlineLocation = (location?: string) =>
  !!location && /(https?:\/\/|zoom|meet\.|google meet|teams|online|virtual|webinar)/i.test(location);

/** The first URL in a venue string, e.g. a Meet or Zoom link. */
export const linkInLocation = (location?: string) =>
  location?.match(/https?:\/\/\S+/i)?.[0];

const calStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/**
 * A pre-filled Google Calendar "new event" link. Opens in the browser and
 * asks the user to save, instead of downloading a file. Two hours when the
 * event has no end time.
 */
export const googleCalendarUrl = (event: {
  title: string;
  event_date: string;
  event_time?: string;
  location?: string;
  description?: string;
}) => {
  const start = new Date(event.event_date);
  if (Number.isNaN(start.getTime())) return undefined;
  const [h, m] = (event.event_time ?? "").split(":").map(Number);
  if (!Number.isNaN(h)) start.setHours(h, m || 0, 0, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${calStamp(start)}/${calStamp(end)}`,
    details: `${(event.description ?? "").slice(0, 500)}\n\n${window.location.href}`.trim(),
    location: event.location ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// No coordinates are stored, so the venue string is handed to Maps search.
export const mapsUrl = (location: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;

export const isPastEvent = (dateStr: string) => {
  const eventDay = new Date(dateStr);
  eventDay.setHours(23, 59, 59, 999);
  return eventDay.getTime() < Date.now();
};

/** Start of the event as a Date (date + "HH:mm" time when present). */
export const eventStart = (event: { event_date: string; event_time?: string }) => {
  const start = new Date(event.event_date);
  if (Number.isNaN(start.getTime())) return start;
  const [h, m] = (event.event_time ?? "").split(":").map(Number);
  if (!Number.isNaN(h)) start.setHours(h, m || 0, 0, 0);
  return start;
};

export type EventTiming = {
  label: string;
  /** "live" and "soon" get emphasis; "past" is muted. */
  tone: "live" | "soon" | "later" | "past";
};

/** "Live now", "Today", "Tomorrow", "In 3 days", "Ended". */
export const eventTiming = (event: {
  event_date: string;
  event_time?: string;
}): EventTiming | null => {
  const start = eventStart(event);
  if (Number.isNaN(start.getTime())) return null;
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const startDay = new Date(start).setHours(0, 0, 0, 0);
  const today = new Date(now).setHours(0, 0, 0, 0);
  const days = Math.round((startDay - today) / dayMs);

  if (days < 0) return { label: "Ended", tone: "past" };
  if (days === 0) {
    const diff = start.getTime() - now.getTime();
    if (diff <= 0) {
      return now.getTime() - start.getTime() < 3 * 60 * 60 * 1000
        ? { label: "Live now", tone: "live" }
        : { label: "Ended", tone: "past" };
    }
    const hrs = Math.floor(diff / (60 * 60 * 1000));
    if (hrs >= 1) return { label: `In ${hrs} hr${hrs > 1 ? "s" : ""}`, tone: "soon" };
    return { label: `In ${Math.max(1, Math.round(diff / 60000))} min`, tone: "soon" };
  }
  if (days === 1) return { label: "Tomorrow", tone: "soon" };
  if (days < 7) return { label: `In ${days} days`, tone: "later" };
  if (days < 30) {
    const w = Math.round(days / 7);
    return { label: `In ${w} week${w > 1 ? "s" : ""}`, tone: "later" };
  }
  return { label: `In ${Math.round(days / 30)} mo`, tone: "later" };
};

/** Glyph per event type (reuses the dashboard glyph set). */
export const EVENT_TYPE_GLYPH: Record<string, GlyphName> = {
  workshop: "resources",
  seminar: "resources",
  conference: "network",
  meetup: "network",
  webinar: "messages",
  networking: "network",
  social: "give",
  career: "posts",
  sports: "events",
  cultural: "give",
  other: "events",
};
