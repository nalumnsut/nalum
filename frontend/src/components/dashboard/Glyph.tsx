import { cn } from "@/lib/utils";

// Filled navigation glyphs for the dashboard. The gradient lives *inside* the
// glyph (never on a tile behind it): vermilion when active or important, grey
// when idle. White detail strokes are cut into the shape on top.
//
// The two gradients are defined once by <GlyphDefs /> (mounted in
// DashboardLayout) and referenced by id, so any number of glyphs share them.

export type GlyphName =
  | "home"
  | "network"
  | "messages"
  | "events"
  | "posts"
  | "ask"
  | "resources"
  | "help"
  | "give"
  | "bell";

interface GlyphShape {
  /** Main filled shape. */
  d: string;
  /** Optional secondary shape, drawn at half opacity (e.g. the second person). */
  d2?: string;
  /** Optional detail lines stroked on top of the fill. */
  d3?: string;
}

const BUBBLE =
  "M12 3c5.2 0 9.4 3.6 9.4 8.2s-4.2 8.2-9.4 8.2c-1.1 0-2.2-.2-3.2-.5l-4.1 1.8c-.6.3-1.2-.3-1-.9l.9-3.3C3.4 15 2.6 13.2 2.6 11.2 2.6 6.6 6.8 3 12 3z";

export const GLYPHS: Record<GlyphName, GlyphShape> = {
  home: {
    d: "M3.2 10.4 11 3.9a1.6 1.6 0 0 1 2 0l7.8 6.5c.4.3.6.8.6 1.3V19a2 2 0 0 1-2 2h-3.6v-5.2a1.2 1.2 0 0 0-1.2-1.2h-3.2a1.2 1.2 0 0 0-1.2 1.2V21H4.6a2 2 0 0 1-2-2v-7.3c0-.5.2-1 .6-1.3z",
  },
  network: {
    d: "M9 11.6a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2zM1.6 19.6c0-3.6 3.3-6.2 7.4-6.2s7.4 2.6 7.4 6.2c0 .8-.6 1.4-1.4 1.4H3c-.8 0-1.4-.6-1.4-1.4z",
    d2: "M16.6 11.2a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8zM17.9 13.5c2.7.4 4.5 2.6 4.5 5.4 0 .7-.5 1.2-1.2 1.2h-3.1c.2-.4.3-.9.3-1.4 0-2-.9-3.8-2.4-5.1.6-.1 1.2-.1 1.9-.1z",
  },
  messages: { d: BUBBLE, d3: "M8 11.3h.01M12 11.3h.01M16 11.3h.01" },
  events: {
    d: "M5.5 4.5h13a2.5 2.5 0 0 1 2.5 2.5v11.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5V7a2.5 2.5 0 0 1 2.5-2.5zM7 2h2.2v4.5H7zM14.8 2H17v4.5h-2.2z",
    d3: "M3.5 9.5h17M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01",
  },
  posts: {
    d: "M6.5 2.5h7.2c.5 0 1 .2 1.4.6l4.8 4.8c.4.4.6.9.6 1.4V19.5a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z",
    d3: "M8.5 12.5h7M8.5 16.5h5",
  },
  ask: {
    d: BUBBLE,
    d3: "M9.8 9.2a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.3M12 15.4h.01",
  },
  resources: {
    d: "M3.5 5.5A2.5 2.5 0 0 1 6 3h5v17.5H6a2.5 2.5 0 0 0-2.5 1zM13 3h5a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 0-2.5-1h-5z",
  },
  help: {
    d: "M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19z",
    d3: "M9.8 9.4a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.3M12 16h.01",
  },
  give: {
    d: "M12 20.5s-8.2-4.7-8.2-10.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.2 2.8c0 6-8.2 10.7-8.2 10.7z",
  },
  bell: {
    d: "M12 2.6a6.6 6.6 0 0 0-6.6 6.6v3.6l-1.6 2.9c-.4.7.1 1.5.9 1.5h14.6c.8 0 1.3-.8.9-1.5l-1.6-2.9V9.2A6.6 6.6 0 0 0 12 2.6zM9.2 18.6h5.6a2.8 2.8 0 0 1-5.6 0z",
  },
};

export const GLYPH_ACTIVE = "nalum-glyph-active";
export const GLYPH_IDLE = "nalum-glyph-idle";
export const GLYPH_IDLE_DARK = "nalum-glyph-idle-dark";

/** Shared gradient definitions. Mount once, high in the dashboard tree. */
export const GlyphDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={GLYPH_ACTIVE} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E2554A" />
        <stop offset="1" stopColor="#B3261E" />
      </linearGradient>
      <linearGradient id={GLYPH_IDLE} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#BDBEC1" />
        <stop offset="1" stopColor="#7C7D81" />
      </linearGradient>
      {/* Idle glyphs on the ink tab bar need a touch more weight to read. */}
      <linearGradient id={GLYPH_IDLE_DARK} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9FA0A4" />
        <stop offset="1" stopColor="#6E6F73" />
      </linearGradient>
    </defs>
  </svg>
);

interface GlyphProps {
  name: GlyphName;
  /** Vermilion gradient when true, grey when false. */
  active?: boolean;
  /** "dark" picks the idle gradient and detail colour tuned for the ink tab bar. */
  surface?: "light" | "dark";
  size?: number;
  className?: string;
}

export const Glyph = ({
  name,
  active = false,
  surface = "light",
  size = 22,
  className,
}: GlyphProps) => {
  const shape = GLYPHS[name];
  const gradient = active
    ? GLYPH_ACTIVE
    : surface === "dark"
      ? GLYPH_IDLE_DARK
      : GLYPH_IDLE;
  // Detail lines read as cut-outs: white on a lit glyph, the bar colour on an
  // idle glyph sitting on the ink bar.
  const detail = !active && surface === "dark" ? "#141414" : "#FFFFFF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <path d={shape.d} fill={`url(#${gradient})`} />
      {shape.d2 && (
        <path d={shape.d2} fill={`url(#${gradient})`} fillOpacity={0.5} />
      )}
      {shape.d3 && (
        <path
          d={shape.d3}
          fill="none"
          stroke={detail}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

export default Glyph;
