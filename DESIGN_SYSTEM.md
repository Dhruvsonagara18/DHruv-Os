# DHruv OS — Design System & Visual Direction

## 1. Visual Identity Direction

**Aesthetic Thesis:** *Premium Editorial × Developer Workstation × Modern OS.*
Graphite surfaces, disciplined hairline borders, crisp Space Grotesk editorial scale, Inter interface clarity, JetBrains Mono technical precision, and a single restrained Electric Cobalt accent (`#668CFF`), with Mint (`#83D6C2`) reserved strictly for verified positive/live states.

---

## 2. Design Tokens (Dark & Light Themes)

### Color Tokens (`globals.css` CSS Variables)

| Token | Dark Theme (Default) | Light Theme | Usage |
| --- | --- | --- | --- |
| `--background` | `#0B0D10` | `#F7F6F2` | Primary canvas (deep graphite / warm off-white) |
| `--surface` | `#12161C` | `#FFFFFF` | Primary cards, sidebars, panels |
| `--surface-elevated` | `#191F28` | `#EFECE6` | Popovers, command palette, hover surfaces |
| `--foreground` | `#F3F1EA` | `#12161C` | Primary editorial & UI text |
| `--muted` | `#A0A8B5` | `#556070` | Secondary labels, captions, metadata |
| `--border` | `#29313D` | `#DDD8CE` | 1px hairline structural dividers |
| `--border-strong` | `#394454` | `#C4BEB2` | Active focus & interactive borders |
| `--accent` | `#668CFF` | `#3B66F5` | Primary action, active nav, focus rings |
| `--accent-hover` | `#83A3FF` | `#2A52D8` | Hover state for primary interactive elements |
| `--accent-subtle` | `rgba(102, 140, 255, 0.12)` | `rgba(59, 102, 245, 0.10)` | Tinted active chips, selected rows |
| `--success` | `#83D6C2` | `#17856D` | Verified/live status, passing tests (used sparingly) |
| `--warning` | `#E6B86A` | `#A86B14` | In-progress / prototype status badges |
| `--danger` | `#E06C75` | `#C43E4B` | Destructive actions & validation errors |

### Typography Scale

- **Display / Headings (`--font-display`):** `Space Grotesk` (500, 600, 700), tight tracking (`-0.03em` on hero/H1, `-0.02em` on H2/H3).
- **Interface / Body (`--font-sans`):** `Inter` (400, 500, 600), comfortable reading measure (`62ch–70ch`), line-height `1.6` for prose.
- **Technical / Code (`--font-mono`):** `JetBrains Mono` (400, 500), used exclusively for micro-labels (`11px`, uppercase, `0.08em` tracking), keyboard shortcuts (`Ctrl K`), code blocks, and terminal/telemetry outputs.

### Spacing, Radius & Borders

- **Spacing Scale:** Base 4px grid (`4, 8, 12, 16, 20, 24, 32, 48, 64, 96`).
- **Radius System:**
  - `--radius-sm`: `6px` (badges, kbd chips, compact toolbar controls)
  - `--radius-md`: `10px` (inputs, buttons, nested panels)
  - `--radius-lg`: `14px` (cards, drawers, command palette)
- **Elevation:** Minimalist flat-layering via `--surface` vs `--surface-elevated` + `1px solid var(--border)`, with soft ambient shadows reserved strictly for floating overlays (Command Palette, Search Dropdown, Popovers).

### Motion Principles

- **Durations:** Micro-interactions `140ms–180ms`; panel/search expansion `220ms–260ms`; page/section reveals `320ms`.
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (crisp deceleration without bounce).
- **Accessibility:** Global `prefers-reduced-motion` compliance via Motion `<MotionConfig reducedMotion="user">` and CSS `@media (prefers-reduced-motion: reduce)`.

---

## 3. Logo & Brand Identity Concept (`DO` Geometric Monogram)

A custom geometric SVG mark derived from **D** and **O** intersecting on an architectural 24×24 precision grid:
- **Outer Frame:** A precision chamfered / squared-D silhouette on the left (`D` stem + architectural curve/bevel) interlocking with a balanced geometric `O` ring/aperture on the right, forming a unified modular bracket/kernel glyph.
- **Deliverable Variants (`components/brand/` & `public/`):**
  1. `DhruvLogoFull` (Monogram + `DHruv OS` wordmark with subtle monospace version tag)
  2. `DhruvMonogram` (Compact 24×24 / 32×32 SVG symbol)
  3. `DhruvLogoMono` (Single-color `currentColor` variant)
  4. Light & Dark theme adaptive tokens (`foreground` + `accent` node dot)
  5. `app/icon.svg` / `favicon.ico` (crisp at 16×16 and 32×32)
  6. `DhruvLoader` (Subtle stroke-pulse geometric loading glyph)
  7. `DhruvAppIcon` (Rounded-square OS dock icon variant)

---

## 4. Complete Component Inventory

- **Brand (`components/brand/`):** `DhruvMonogram`, `DhruvWordmark`, `DhruvLoader`, `DhruvAppIcon`.
- **Layout (`components/layout/`):** `AppShell`, `TopNav`, `MobileDrawer`, `Footer`, `ThemeProvider`, `ThemeToggle`, `SectionHeader`, `GridPatternBackdrop`.
- **Navigation (`components/navigation/`):** `NavLink` (with animated underline), `Breadcrumbs`, `SegmentedTabs`, `Pagination`.
- **Search & Command (`components/search/`, `components/command-palette/`):**
  - `ExpandableSearch` (compact pill in topbar -> widens smoothly on hover -> expands into categorized live search panel on focus/click; full-screen overlay on mobile).
  - `CommandPalette` (`Ctrl/Cmd + K`, grouped commands, arrow navigation, theme switching, quick route jumps).
- **Primitives (`components/ui/`):**
  - `Button` (`primary`, `secondary`, `outline`, `ghost`, `icon`, `link`, `destructive`, `toolbar`, with loading & disabled states).
  - `Card` (asymmetric feature cards, project preview cards, telemetry metric cards, article cards, timeline cards).
  - `Input`, `Textarea`, `Select`, `Combobox`, `Badge`, `StatusDot`, `Skeleton`, `EmptyState`, `ErrorState`, `Tooltip`, `Modal`, `Drawer`, `Toast`.
- **Technical (`components/technical/`):** `CodeBlock`, `TerminalPanel`, `ArchitectureCanvas` (React Flow wrapper), `SchemaViewer`.
- **Module-Specific:** `command-center/`, `projects/`, `intelligence/`, `playground/`, `journal/`, `assistant/`, `admin/`.

---

## 5. Homepage (Command Center) Direction

The homepage rejects the generic "hero + 3 cards + footer" pattern in favor of an **Asymmetric OS Workspace Composition**:
1. **Top System Bar:** Monogram + `DHruv OS`, primary module links (`Projects`, `Playground`, `Intelligence`, `Journal`, `About`), **Expandable Global Search** (`Ctrl K`), Theme Toggle, and AI Assistant trigger.
2. **Primary Split Canvas (Above the Fold):**
   - **Left Column (7 cols):** Editorial identity header (`Dhruv Sonagara` • `B.Tech CSE, SVNIT Surat`), concise engineering thesis, primary functional actions (`Explore Projects`, `Launch Playground`, `Open Command Palette`), and verified system metadata strip (no fake stats).
   - **Right Column (5 cols):** Live **OS Workspace Inspector** — interactive tabbed module preview (`System`, `Projects`, `Playground`) showing real database-backed/verified snapshots, active stack topology, and a working mini command launcher (every button executes a real route or tool).
3. **Asymmetric Project Showcase Strip:** Highlighted verified/migrated projects (`MovieBook`, `GRANTLY`) with explicit status badges (`Concept` / `Deployed` / `In Progress`), architecture preview tags, and direct case-study links.
4. **Interactive Lab & Journal Dual Band:** Live preview card into the Algorithm/SQL Playground alongside the latest Engineering Journal entries (or honest empty state when unpublished).
5. **Quick Access Dock / Footer:** Keyboard shortcut legend, GitHub/Contact links, and Control Room entry link.
