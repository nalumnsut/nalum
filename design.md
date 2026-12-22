---
name: Academic Prestige
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#5b403c'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#8f706b'
  outline-variant: '#e4beb8'
  surface-tint: '#b82014'
  primary: '#6e0000'
  on-primary: '#ffffff'
  primary-container: '#990000'
  on-primary-container: '#ffa092'
  inverse-primary: '#ffb4a8'
  secondary: '#545f72'
  on-secondary: '#ffffff'
  secondary-container: '#d5e0f7'
  on-secondary-container: '#586377'
  tertiary: '#293344'
  on-tertiary: '#ffffff'
  tertiary-container: '#404a5c'
  on-tertiary-container: '#afbacf'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a8'
  on-primary-fixed: '#410000'
  on-primary-fixed-variant: '#930000'
  secondary-fixed: '#d8e3fa'
  secondary-fixed-dim: '#bcc7dd'
  on-secondary-fixed: '#111c2c'
  on-secondary-fixed-variant: '#3c475a'
  tertiary-fixed: '#d9e3f9'
  tertiary-fixed-dim: '#bdc7dc'
  on-tertiary-fixed: '#121c2c'
  on-tertiary-fixed-variant: '#3d4759'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  headline-xl:
    fontFamily: Hanken Grotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 24px
  margin: 32px
  max-width: 1440px
---

> **Two systems.** Everything below "Brand & Style" describes **Academic Prestige**, used by the public site (landing, login, signup, public events, map). Pages under `/dashboard/*` use **Graphite**, documented in the last section, [Dashboard: Graphite](#dashboard-graphite). Where they disagree inside the dashboard, Graphite wins.

## Brand & Style

This design system targets an elite alumni network, balancing the gravity of a prestigious educational institution with the modern functionality of a high-end SaaS platform. The personality is authoritative yet welcoming, aiming to evoke a sense of lifelong belonging and professional pride.

The visual style is **Corporate Modern** with a focus on **Tonal Layering**. It prioritizes high information density without clutter, using generous whitespace to separate distinct data modules. The aesthetic avoids trendy gimmicks, opting instead for a timeless, structured layout that communicates reliability and exclusivity.

## Colors

The palette is anchored by a deep crimson, used strategically for primary actions and brand identifiers to maintain an academic tone. The background utilizes a soft off-white to reduce eye strain during long sessions and distinguish the interface from standard "white-label" portals.

- **Primary (#990000):** Used for "Call to Action" buttons, active states, and institutional branding.
- **Secondary / Slate (#4A5568):** Utilized for secondary text, icons, and structural borders.
- **Surface / Background (#F8F9FA):** The base canvas for the entire application.
- **Success/Warning/Error:** Standard semantic colors should be desaturated to align with the professional slate tones of the system.

## Typography

The design system employs **Hanken Grotesk** across all roles to ensure a sharp, contemporary feel that remains highly legible in data-dense environments. 

- **Headlines:** Use tighter letter spacing and heavier weights to create an authoritative hierarchy.
- **Body Text:** Maintains a standard weight with comfortable line heights for reading long-form institutional news or directory bios.
- **Labels:** Used for metadata, table headers, and overlines. Small labels should occasionally use uppercase styling with slight letter spacing to differentiate them from body text.

## Layout & Spacing

The layout follows a **Fixed Grid** model on desktop, centered within a 1440px container to maintain readability. 

- **Grid:** A 12-column system is used for the dashboard. Cards typically span 4 columns (for stats/news) or 8 columns (for main activity feeds).
- **Rhythm:** An 8px linear scale governs all padding and margins. 
- **Mobile Adaptivity:** On mobile devices, margins reduce to 16px and the 12-column grid collapses into a single column. All cards become full-width.
- **Information Density:** Use `spacing-md` (16px) for internal card padding to keep data compact but distinct.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and tonal contrast. Since the background is off-white (#F8F9FA), cards use pure white (#FFFFFF) to naturally lift from the surface.

- **Level 0 (Surface):** The #F8F9FA background.
- **Level 1 (Cards):** Pure white background with a subtle, highly diffused shadow: `0 4px 20px rgba(0, 0, 0, 0.04)`.
- **Level 2 (Dropdowns/Modals):** Pure white background with a more pronounced shadow: `0 12px 32px rgba(0, 0, 0, 0.08)`.
- **Borders:** Cards and inputs use a 1px solid border in a light slate tint (#E2E8F0) to define edges without adding visual weight.

## Shapes

The shape language is consistently rounded to soften the formal nature of the academic content.

- **Standard Elements:** Buttons and small inputs use a 0.5rem (8px) radius.
- **Containers:** Dashboard cards and major sections use a 1rem (16px) radius to create a distinct "modular" feel.
- **Interactive States:** Focus states should follow the container's radius with a 2px offset ring.

## Components

### Buttons
- **Primary:** Crimson background with white text. No gradient. High-contrast hover state (darker crimson).
- **Secondary:** White background with a 1px slate border and slate text.
- **Ghost:** No background or border, crimson text, used for less urgent actions like "View All."

### Cards
All dashboard modules reside in white cards with 16px corner radius. Each card should have a standard header section with a `headline-md` title and optional action link.

### Input Fields
Inputs use a light slate border. Upon focus, the border changes to crimson with a subtle crimson outer glow. Labels are positioned above the field in `label-md` style.

### Lists & Tables
Tables should have minimal decoration. Use 1px slate horizontal dividers only. Row hover states should use a very light tint of the primary color (2% opacity) to highlight the active selection.

### Chips & Badges
Used for graduation years or donation tiers. These should have a subtle background (light slate or light crimson) with dark text, utilizing a pill-shaped radius (rounded-xl).
---

## Dashboard: Graphite

The signed-in app (`/dashboard/*`). Calm graphite neutrals, one vermilion accent, flat tonal surfaces, gradient only where it earns it. Mobile-first; on phones it behaves like an app (floating tab bar, bottom sheets).

### Where it lives

- **Theme scope:** `DashboardLayout` adds `.theme-graphite` to `<html>` while a dashboard route is mounted, so portals (dialogs, menus, sheets) get it too. Public pages never see these tokens.
- **Tokens:** `.theme-graphite` in `frontend/src/index.css`. **Primitives:** the `@layer components` block in the same file. Use the primitives; don't re-create them with ad-hoc classes.
- **Icons:** `frontend/src/components/dashboard/Glyph.tsx`, filled glyphs with a gradient *inside the shape* (vermilion when active, grey when idle). Use them for navigation, section empty states and At a glance items. Everything else uses lucide at 16–18px, stroke 1.8–2.

### Colour

| Role | Value | Use |
|---|---|---|
| Ground | `hsl(60 8% 93%)` `#EDEDE9` | Behind the sidebar and the page sheet |
| Sheet / card | `#FFFFFF` | Page content surface |
| Ink | `#141414` | Text, primary buttons, active chips |
| Muted text | `hsl(228 3% 35%)` `#55565B` | Meta, descriptions |
| Tonal fill | `#F1F1ED` (hover `#E7E7E2`) | Secondary buttons, date tiles, icon buttons |
| Field / tag fill | `#F4F4F1` | Inputs, search, tags |
| Hairline | `#ECECE8` / `#E6E6E1` | Row dividers, card outline |
| Accent (crimson, from the NSUT logo; token still named `--vermilion`) | `hsl(3 72% 42%)` `#B9271E`, dark mode `hsl(3 72% 56%)`; buttons/glyphs `#E2554A → #B3261E` | Accent: badges, unread dots, the one highlight button, active glyphs |
| Primary subtle | `hsl(12 75% 94%)` on `hsl(10 80% 31%)` | "Connected", liked, positive selected states |

Vermilion is an accent, not a fill colour for large areas. At most one `btn-accent` per screen.

**Never hard-code these hex values in components.** The neutrals are CSS variables on `.theme-graphite` (`--g-ink`, `--g-tonal`, `--g-tonal-hover`, `--g-field`, `--g-soft`, `--g-hair`, `--g-line`, `--g-line-strong`, `--g-text2`, `--g-placeholder`, `--g-bar`, `--g-btn-top/bot/fg`). Write `bg-[var(--g-field)]`, `text-foreground`, `bg-card`, `ring-card`, never `bg-white`, `bg-[#F4F4F1]` or `text-[#141414]`, so dark mode keeps working.

### Dark mode

- `.theme-graphite.dark` (in `index.css`) overrides the HSL tokens and every `--g-*` value. The ground goes near-black, cards one step lighter, and ink inverts: `btn-ink` becomes a light gradient with dark text.
- The dashboard has its own preference (Light / Dark / System), stored in `localStorage` under `nalum-dashboard-theme` (`hooks/useDashboardTheme.ts`). Public pages stay light: `main.tsx` forces next-themes to light, and `DashboardLayout` adds `.dark` to `<html>` only inside `/dashboard`.
- The switch is `ThemeToggle` (a `segmented` radiogroup): at the bottom of the sidebar on desktop, and under "Appearance" in the phone profile menu.
- Colour that must stay fixed in both themes (vermilion badges, photo overlays) may use literal values. Everything else goes through tokens.
- Use the Graphite primitives through plain `<button>` or shadcn `Button`. `Button` drops its own variant classes when it sees a `btn-*` class, because Tailwind utilities would otherwise override the primitive.

### Gradients: where they are allowed

- **Yes:** `btn-ink` (lit ink), `btn-accent` (lit vermilion), `tile-ink` (the next/featured date), avatar fallbacks (pastel 160° gradients in `UserAvatar`), and the inside of `Glyph` icons.
- **No:** anything light that sits on white: secondary buttons, date tiles, like/upvote buttons, icon buttons, cards, chips, inputs. These are flat tonal fills (`#F1F1ED` / `#F4F4F1`) with no border or shadow. A pressed toggle (e.g. liked) uses `aria-pressed="true"`, which tints it with primary-subtle.
- Never put an icon on a gradient square. The gradient goes inside the icon (Glyph) instead.

### Typography

Plus Jakarta Sans. The Tailwind font sizes read CSS variables, which `.theme-graphite` sets smaller than the public site.

| Class | Size | Use |
|---|---|---|
| `dash-h1` | 24px phone / 30px desktop, extrabold, -0.03em | Page title (one per page) |
| `dash-sub` | 14px muted | Line under the page title |
| `dash-h2` | 17px extrabold | Section titles |
| `dash-label` | 11.5px bold uppercase, 0.08em | Group labels (TODAY, MORE) |
| Row title | 15px extrabold | Person, event, post titles in lists |
| Body | 14px / 21px | Default |
| Meta | 12–13px muted | Times, counts, class lines ("CSE ’20 · Google") |

### Layout & spacing

- **Desktop:** the sidebar sits on the ground; content is a white sheet that runs to the right and bottom edges of the window, with a 12px gap only on its top and left, and only its top-left corner rounded (`rounded-tl-sheet`, 28px). Content padding `px-8 pt-7`, max width 1240px, set once by the layout. **Pages must not add their own `mx-auto max-w-*` wrapper.** A left-aligned readable max width on a form column is fine.
- **Brand title:** "NSUT Alumni" beside the logo, with the **N** and **Alum** in `text-vermilion`; no subtext.
- **Phone:** `px-4`, a compact header (logo, search, bell), and the floating tab bar. The layout pads the bottom (`pb-40`) and draws a fade in the card colour behind the bar, so content never hides under it. Anything sticky at the bottom on phones sits at `bottom-[92px]`.
  - The tab bar's + is the only Create entry on phones; Home hides Find people and Create below `md`.
  - The tab bar has four destinations (Home, Network, Events, Messages). Posts, Study resources and Help desk are in the profile menu (tap the avatar).
  - An open chat thread is full-screen: no header, no tab bar.
  - Rows with two text actions (connection requests) put the actions on their own full-width row under the name below `sm`. Page tabs (`segmented`) stretch to full width below `sm`.
  - A profile header is centred on phones and left-aligned from `sm`.
- **Rhythm:** 24–28px between page sections, 12–16px inside a group, 8–10px between related controls.
- **Home:** header row (greeting, Find people, Create). Below it, the main column holds At a glance and then Community; the right rail (260–320px) holds People you may know and Coming up. The rail drops below the feed when there isn't room.
- **Events list:** on `xl` and up it is master–detail, as in the mock: the list on the left, the selected event in a `StickyRail` preview on the right (`EventPreview`), with the selected row tinted `--g-soft`. Below `xl` a row opens the event page.
- **Network cards:** a 64px avatar beside the name (two lines max), class line and a small role tag; facts and skills below a hairline.
- **Two-column pages** (home, post, event, profile): the side column is always `StickyRail` (`components/dashboard/StickyRail.tsx`), never a bare `<aside>`. It pins below the top (or a sticky page header, via `offset`) so a long main column never leaves an empty column beside it, scrolls on its own when taller than the screen, and swallows the wheel while pinned, so scrolling over it never moves the feed. Below `lg` (or when it wraps under the main column) it is a plain block.

### Surfaces

- **Prefer unboxed.** Lists and sections are separated by hairlines with a `dash-h2` title. No piles of cards.
- `dash-card` (white, 22px radius, hairline plus a whisper of shadow) is for a genuinely separate object: a person card in the directory, a side-rail block, At a glance cards. Add `dash-card-hover` only when the whole card is a link.
- Popovers and menus: 16–22px radius, white, soft drop shadow. Phone menus become bottom sheets (`Drawer`, `rounded-t-[28px]`).

### Components

- **Buttons:** all are h-10 (40px) and fully rounded.
  - `btn-ink`: primary.
  - `btn-gl`: secondary, flat tonal.
  - `btn-accent`: highlight, vermilion; at most one per screen.
  - `btn-icon`: makes any of them a 40px circle.
  - The shadcn default `<Button>` renders as `btn-ink` inside the dashboard.
- **Create:** a `btn-ink` "+ Create ⌄" dropdown on Home (`CreateMenu`). On phones, the tab bar's + opens the same items as a bottom sheet. Both call `createItemsFor(role)` in `components/dashboard/createItems.ts`, which drops what the role can't do; with one item left, Home shows it as a plain `btn-ink` button.
- **Role-gated actions:** never offer an action the server will refuse. Check `canCreatePosts` / `canHostEvents` in `lib/permissions.ts` (students can do neither, admins can't host) instead of listing roles inline. The page behind the action shows an empty state explaining who can use it, since it can still be opened by URL.
- **Chips:** `chip` (h-9) for filters. Ghost (hairline) when off, flat ink when on, via `aria-pressed`, `aria-checked` or `aria-selected`. Rows of chips scroll sideways on phones (`overflow-x-auto scrollbar-hide`, bleeding to the screen edge).
- **Segmented:** `segmented` for 2–3 views of one page (Discover / My network / Requests, Upcoming / Hosted by you). Grey track, white raised thumb. The on-state is read from `aria-selected`, `aria-pressed`, `aria-checked`, `aria-current="page"`, `data-state="active"` or `.is-on` on the direct child.
- **Tags:** `tag` (h-6, `#F4F4F1`) for skills, post tags and event types.
- **Search:** `field-soft`, a 44–50px pill with a search icon.
- **Form fields:**
  - shadcn `Input`, `Textarea` and `SelectTrigger` carry `.ui-field`. In the dashboard that makes a 44px soft tonal field that turns white with an ink ring on focus. Don't override its border, background, height or radius.
  - Use `field-label` above a field and `field-hint` below it; error text adds `text-destructive`.
  - Grid: two columns from md up (`gap-x-4 gap-y-5`), one column on phones.
  - Actions go at the end: primary `btn-ink`, cancel `btn-gl`.
- **Date tiles:** about 44–88px rounded squares with the month in small caps and the day in extrabold. `tile-gl` (flat tonal) for most; `tile-ink` for the next one.
- **Overlay panels:** search and notifications open as the same centred `CenterSheet` (`components/dashboard/CenterSheet.tsx`): upper third of the screen, 600px max, 24px radius, blurred scrim. A header row, then a `segmented` scope, then the only scrolling region; keyboard hints use `Kbd`. Actions in a panel header are buttons (`btn-gl` pill, `btn-icon` ⋯ menu for secondary and destructive ones, `btn-icon` close), never bare text links.
- **Quick search (Ctrl K):** large bare input as the sheet header; with no query it shows Recent searches and Jump to tiles (glyphs); results are grouped People / Posts / Events with the matched text highlighted, inset rounded rows, and ↵ on the active row.
- **Chatbot bubble:** the third-party `<digiiq-chatbot>` is draggable (`lib/chatbotDock.ts`); it snaps to the nearest side edge and remembers its height. Keep page-level floating UI out of the bottom corners.
- **Toasts:** one system, `sonner`; always `import { toast } from "sonner"` and mount only the single `<Toaster />` in `App.tsx` (styled in `components/ui/sonner.tsx`). A toast is an unstyled `rounded-2xl` `bg-card` card with a hairline `border-border` and a soft shadow, a 13.5px semibold title and a 12.5px muted description. A 28px round tile leads it: emerald for success, `destructive` for error, amber for warning, tonal for info and loading. An action is a small ink pill; the close button shows on hover. Bottom-centre on desktop, stacked open (bottom corners belong to the chatbot bubble); on phones full-width, 96px above the floating tab bar. It follows the `.dark` class on `<html>`, so use only token classes in it. Don't add another toast library or `use-toast`.
- **Avatars:** `UserAvatar`. Pastel gradient fallback with ink initials and no border.
- **Status:**
  - Unread and new: an 8px vermilion dot.
  - Counts: a vermilion pill badge (sidebar) or an ink pill badge (inside segmented tabs).
  - State tags: "Live" uses success-subtle, "Changes needed" primary-subtle, anything else secondary.
- **Events:** rows and the detail hero share one vocabulary.
  - Date tile (`tile-ink` for the next or upcoming one, `tile-gl` once past), a type `Glyph` inside the `tag`, and a `TimingChip` ("Live now", "Tomorrow", "In 3 days", "Ended"; primary-subtle when imminent, tonal otherwise). Helpers are `eventTiming` and `EVENT_TYPE_GLYPH` in `lib/events.ts`.
  - Host: rows show a 20px `UserAvatar` and "Hosted by Name". The detail page shows a `HostBlock` (`components/events/EventBits.tsx`: large avatar, name, role at company and branch/batch, linking to `/dashboard/alumni/:id`) in a `dash-card`. The event stores only `created_by`, so the profile is fetched on the detail page and falls back to `creator_name`.
  - Don't show attendee stacks or seat meters until the API returns registrations.
  - The detail page's right column uses `StickyRail`.
- **Overflow actions:** if a row has more than two actions, phones show a ⋯ `DropdownMenu`; desktop may show them inline.
- **Empty states:** a 36–40px `Glyph`, one bold line and one muted line, plus an action only if there's an obvious one.

### Motion

Short and quiet: 150–200ms colour and shadow changes, a 2px lift on hoverable cards, and staggered fade-up on page load (`Stagger`). Respect `prefers-reduced-motion`.

### Keeping this current

This section is the source of truth for `/dashboard/*`. If you change a token, a primitive in `index.css` or a pattern above, update this section in the same change.
