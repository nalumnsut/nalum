# Agent instructions

## UI work

- **Dashboard pages** (`/dashboard/*`, `frontend/src/pages/dashboard`, and components used there) follow the **Graphite** system in [design.md → Dashboard: Graphite](design.md#dashboard-graphite).
  - Read that section before changing dashboard UI.
  - Build with its primitives (`frontend/src/index.css`, `@layer components`: `dash-h1`, `btn-ink`, `btn-gl`, `chip`, `segmented`, `dash-card`, `.ui-field` and the rest) and with `Glyph` icons.
  - Don't invent one-off styles.
- **Public pages** follow **Academic Prestige**, the rest of `design.md`. Don't use Graphite primitives there.
- **Keep design.md current.** When you change a dashboard token, a primitive or a pattern (layout, buttons, forms, surfaces, icons), update the Graphite section of `design.md` in the same change. If a change deliberately breaks a documented rule, change the rule; don't leave the doc stale.
- **Shared components** (`UserAvatar`, shadcn `ui/*`) are used by both systems. Scope dashboard-only looks under `.theme-graphite` rather than changing their base styles.
