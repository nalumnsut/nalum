// Makes the third-party "Talk to me" chatbot (<digiiq-chatbot>, loaded in
// index.html) draggable. Drop it anywhere and it snaps to the nearest side
// edge, keeping its height. The spot is remembered per device.
//
// The widget renders a fixed `.widget-shell` inside an open shadow root. We
// inject one rule there that reads its position from CSS variables on the
// host, so re-renders inside the widget can't undo it.

const KEY = "nalum-chatbot-dock";
const MARGIN = 16;
const DRAG_THRESHOLD = 6;

type Dock = { side: "left" | "right"; bottom: number };

const read = (): Dock => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (v && (v.side === "left" || v.side === "right") && typeof v.bottom === "number") return v;
  } catch {
    /* ignore */
  }
  return { side: "right", bottom: 24 };
};

const STYLE = `
.widget-shell {
  left: var(--dock-left, auto) !important;
  right: var(--dock-right, 24px) !important;
  bottom: var(--dock-bottom, 24px) !important;
}
.widget-shell.dock-snapping { transition: left .22s cubic-bezier(.2,0,0,1), bottom .22s cubic-bezier(.2,0,0,1); }
.widget-shell.dock-dragging { cursor: grabbing !important; }
.widget-shell.dock-dragging * { cursor: grabbing !important; }
.widget-shell > button, .widget-shell [class*="launcher"] { touch-action: none; }
`;

function attach(host: HTMLElement, root: ShadowRoot) {
  if (root.querySelector("style[data-dock]")) return;
  const style = document.createElement("style");
  style.dataset.dock = "";
  style.textContent = STYLE;
  root.appendChild(style);

  const clampBottom = (b: number, h: number) =>
    Math.max(MARGIN, Math.min(b, window.innerHeight - h - MARGIN));

  const apply = (d: Dock) => {
    const shell = root.querySelector<HTMLElement>(".widget-shell");
    const h = shell?.offsetHeight ?? 56;
    host.style.setProperty("--dock-bottom", `${clampBottom(d.bottom, h)}px`);
    if (d.side === "left") {
      host.style.setProperty("--dock-left", `${MARGIN}px`);
      host.style.setProperty("--dock-right", "auto");
    } else {
      host.style.setProperty("--dock-left", "auto");
      host.style.setProperty("--dock-right", `${MARGIN}px`);
    }
  };

  let dock = read();
  apply(dock);
  window.addEventListener("resize", () => apply(dock));
  // When the chat panel opens it grows upwards; keep it on screen.
  const shellEl = root.querySelector<HTMLElement>(".widget-shell");
  if (shellEl) new ResizeObserver(() => !start && apply(dock)).observe(shellEl);

  let start: { x: number; y: number; left: number; top: number; w: number; h: number } | null = null;
  let dragging = false;
  let suppressClick = false;

  host.addEventListener("pointerdown", (e) => {
    const shell = root.querySelector<HTMLElement>(".widget-shell");
    if (!shell || e.button !== 0) return;
    // Only the launcher drags; the open chat panel stays interactive.
    if (shell.offsetHeight > 120) return;
    const r = shell.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, w: r.width, h: r.height };
    dragging = false;
  });

  window.addEventListener("pointermove", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    const shell = root.querySelector<HTMLElement>(".widget-shell");
    if (!shell) return;
    if (!dragging) {
      dragging = true;
      shell.classList.remove("dock-snapping");
      shell.classList.add("dock-dragging");
    }
    const left = Math.max(0, Math.min(start.left + dx, window.innerWidth - start.w));
    const top = Math.max(0, Math.min(start.top + dy, window.innerHeight - start.h));
    host.style.setProperty("--dock-left", `${left}px`);
    host.style.setProperty("--dock-right", "auto");
    host.style.setProperty("--dock-bottom", `${window.innerHeight - top - start.h}px`);
  });

  const end = () => {
    if (!start) return;
    const shell = root.querySelector<HTMLElement>(".widget-shell");
    if (dragging && shell) {
      suppressClick = true;
      const r = shell.getBoundingClientRect();
      const side: Dock["side"] = r.left + r.width / 2 < window.innerWidth / 2 ? "left" : "right";
      const bottom = clampBottom(window.innerHeight - r.bottom, r.height);
      // Animate to the edge in px, then hand over to the side-anchored values.
      shell.classList.remove("dock-dragging");
      shell.classList.add("dock-snapping");
      host.style.setProperty(
        "--dock-left",
        `${side === "left" ? MARGIN : window.innerWidth - r.width - MARGIN}px`,
      );
      host.style.setProperty("--dock-bottom", `${bottom}px`);
      dock = { side, bottom };
      localStorage.setItem(KEY, JSON.stringify(dock));
      window.setTimeout(() => {
        shell.classList.remove("dock-snapping");
        apply(dock);
      }, 240);
    }
    start = null;
    dragging = false;
  };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);

  // A drag must not also open the chat.
  host.addEventListener(
    "click",
    (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}

export function initChatbotDock() {
  if (typeof window === "undefined" || !("customElements" in window)) return;
  customElements.whenDefined("digiiq-chatbot").then(() => {
    let tries = 0;
    const tick = () => {
      const host = document.querySelector<HTMLElement>("digiiq-chatbot");
      const root = host?.shadowRoot;
      if (host && root && root.querySelector(".widget-shell")) {
        attach(host, root);
        return;
      }
      if (++tries < 40) window.setTimeout(tick, 250);
    };
    tick();
  });
}
