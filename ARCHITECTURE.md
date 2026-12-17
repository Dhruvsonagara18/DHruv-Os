# DHruv OS — System Architecture

## 1. Architectural Principles

- **Monolithic Full-Stack Modularity:** Next.js App Router serves UI, Server Components, Server Actions, and Route Handlers from a single cohesive codebase. No separate Express server is introduced.
- **Database-Driven Content:** All portfolio, project, journal, education, skill, and configuration data lives in PostgreSQL via Prisma, eliminating hardcoded personal data in React components.
- **Strict Client/Server Security Boundary:** Secrets, AI provider keys, GitHub tokens, auth secrets, and database credentials never cross into client bundles.
- **Progressive Enhancement & Graceful Degradation:** External integrations (GitHub, LeetCode, AI Provider) are optional and cached; the core site operates 100% independently when unconfigured.

---

## 2. Proposed Tech Stack

| Layer | Technology | Rationale |
| --- | --- | --- |
| **Framework** | Next.js 16 (App Router) + React 19 + TypeScript | Hybrid SSR/RSC performance, built-in API routes, Server Actions, image & font optimization. |
| **Styling & UI** | Tailwind CSS v4 + CSS Design Tokens + `lucide-react` + custom primitives | Deterministic token control across Dark/Light themes without template bloat. |
| **Motion** | `motion` (Motion for React) | Physics-calibrated transitions, layout animations for expandable search, `prefers-reduced-motion` support. |
| **Diagrams** | `@xyflow/react` (React Flow) | Interactive node/edge architecture exploration per project case study. |
| **Database & ORM** | PostgreSQL + Prisma ORM | Relational integrity, normalized schema, type-safe queries, migrations, and seeding. |
| **Validation** | Zod | Shared request/form validation across client forms, Server Actions, and Route Handlers. |
| **Authentication** | Auth.js (`next-auth` v5) with Credentials + bcrypt/argon2 password hashing (or signed HTTP-only session) | Industry-standard, server-verified sessions, CSRF protection, middleware route guarding. |
| **AI Assistant** | Vercel AI SDK (`ai`) + configurable provider adapter | Streaming responses, provider-agnostic model switching, zero vendor lock-in. |
| **SQL Sandbox** | Client-side isolated SQLite WASM (`sql.js`) | Zero risk to production PostgreSQL; real SQL execution (`SELECT`, `JOIN`, `GROUP BY`, `INSERT`, `UPDATE`, `DELETE`) on resettable demo tables. |
| **Testing** | Vitest / Node test runner + Playwright + TypeScript + ESLint | Unit, API integration, and real browser E2E verification across desktop/mobile. |

---

## 3. Directory Structure

```text
dhruv-os/
├── app/
│   ├── (public)/                 # Public DHruv OS experience
│   │   ├── layout.tsx            # Public shell (Topbar, Search, Command Palette, Footer)
│   │   ├── page.tsx              # Module 1: Command Center
│   │   ├── projects/
│   │   │   ├── page.tsx          # Module 2: Project Intelligence Index
│   │   │   └── [slug]/page.tsx   # Project Case Study + React Flow Architecture
│   │   ├── intelligence/page.tsx # Module 3: Developer Intelligence Dashboard
│   │   ├── playground/page.tsx   # Module 4: Engineering Playground
│   │   ├── journal/
│   │   │   ├── page.tsx          # Module 6: Engineering Journal Index
│   │   │   └── [slug]/page.tsx   # Article Reader
│   │   ├── about/page.tsx        # Verified Profile, Education, Skills, Experience
│   │   └── contact/page.tsx      # Contact & Message Intake
│   ├── admin/                    # Module 7: Private Control Room
│   │   ├── login/page.tsx
│   │   ├── layout.tsx            # Server-verified auth guard + Admin Sidebar
│   │   ├── page.tsx              # Control Room Overview
│   │   ├── profile/page.tsx
│   │   ├── education/page.tsx
│   │   ├── projects/page.tsx
│   │   ├── skills/page.tsx
│   │   ├── experience/page.tsx
│   │   ├── achievements/page.tsx
│   │   ├── journal/page.tsx
│   │   ├── messages/page.tsx
│   │   └── settings/page.tsx
│   ├── api/
│   │   ├── health/route.ts
│   │   ├── search/route.ts       # Real search across projects, articles, playground, commands
│   │   ├── assistant/route.ts    # Module 5: Streaming AI Portfolio Assistant
│   │   ├── github/route.ts       # Cached GitHub API proxy
│   │   ├── contact/route.ts      # Rate-limited, Zod-validated message submission
│   │   └── auth/[...nextauth]/route.ts
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── brand/                    # DO monogram variants & favicon assets
│   ├── layout/                   # AppShell, Topbar, Sidebar, Footer, ThemeProvider
│   ├── navigation/               # NavLinks, Breadcrumbs, MobileMenu, Tabs
│   ├── search/                   # Expandable Navbar Search + Mobile Search Modal
│   ├── command-palette/          # Ctrl/Cmd + K Command Palette
│   ├── ui/                       # Button, Card, Input, Badge, Modal, Drawer, Toast, Skeleton
│   ├── command-center/           # Homepage modules & interactive workspace widgets
│   ├── projects/                 # Case study sections, React Flow Architecture Viewer
│   ├── intelligence/             # GitHub / LeetCode metric cards & fallback states
│   ├── playground/               # Algorithm engine, DS visualizers, SQL Sandbox
│   ├── journal/                  # MDX/Markdown renderer, TOC, tag filters
│   ├── assistant/                # AI Assistant drawer & chat interface
│   └── admin/                    # Control Room editors & tables
├── lib/
│   ├── auth/                     # Auth configuration & session helpers
│   ├── db/                       # Prisma client singleton & repository queries
│   ├── ai/                       # Provider adapter, grounded context builder, rate limiter
│   ├── integrations/             # GitHub & optional platform fetchers + cache layer
│   ├── validation/               # Zod schemas shared across actions & routes
│   ├── playground/               # Pure TS algorithm step generators & DS engines
│   └── utils/                    # cn(), formatting, reading time, safe errors
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
└── tests/
    ├── unit/
    └── e2e/
```

---

## 4. Data Flow & Security Architecture

1. **Public Reads:** Server Components query Prisma via `lib/db/` repositories that enforce `status = PUBLISHED` and `isPublic = true`. Unpublished or draft records never serialize to public RSC payloads.
2. **Global Search & Command Palette:** Client queries `/api/search?q=...` (debounced) merged with deterministic client navigation/theme commands. Only published entities are indexed/returned.
3. **Admin Mutations:** Protected by server-side session verification in `middleware.ts` AND inside every Server Action / API Route Handler (`requireAdminSession()`). Inputs are validated with Zod before hitting Prisma.
4. **AI Assistant Flow:**
   - User prompt -> `/api/assistant` -> Zod validation + IP/session rate limiter.
   - Check `AI_PROVIDER` & API key -> if missing, return structured `503` / `unavailable` status.
   - Server fetches verified published `Profile`, `Education`, `Project`, `Technology`, `BlogPost` summaries from DB -> injects strict anti-hallucination system prompt -> streams response via Vercel AI SDK.
5. **External Telemetry (GitHub):**
   - Server checks `ExternalIntegration` / cache TTL -> if stale, calls official GitHub REST/GraphQL API with optional server-side `GITHUB_TOKEN` -> stores normalized snapshot + `lastSyncedAt` -> serves UI with source badge and timestamp.
