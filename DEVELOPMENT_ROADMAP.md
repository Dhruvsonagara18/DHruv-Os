# DHruv OS — Development Roadmap

## Phase 0 — Project Foundation *(Completed)*
- [x] Inspect workspace and verify Node.js, npm, Git, Python environment
- [x] Initialize isolated Git repository (`main` branch) inside `DHruv-Os`
- [x] Scaffold Next.js App Router + TypeScript + Tailwind CSS + ESLint shell
- [x] Author core architecture, blueprint, design system, database, and environment docs
- [x] Verify initial `tsc`, `eslint`, and `next build` pass

## Phase 1 — Visual Foundation & Design System *(Completed)*
- [x] Configure `Space Grotesk`, `Inter`, and `JetBrains Mono` via `next/font/google`
- [x] Implement Dark & Light design tokens in `app/globals.css` + `ThemeProvider`
- [x] Create `DO` geometric monogram SVG logo system and app icons
- [x] Build core UI primitives (`Button`, `Card`, `Input`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState`)
- [x] Build responsive TopNav, MobileDrawer, Footer, Expandable Search, and `Ctrl/Cmd + K` Command Palette
- [x] Implement Command Center homepage (`/`)
- [x] Browser test desktop, laptop, tablet, and mobile + light/dark themes

## Phase 2 — Core Public Experience *(Completed)*
- [x] Inspect `MovieBook`, `GRANTLY`, and existing portfolio references for verified facts only
- [x] Build Project Intelligence (`/projects` and `/projects/[slug]`) with React Flow Architecture Viewer
- [x] Build Developer Intelligence layout (`/intelligence`) with honest empty/unavailable states
- [x] Build Engineering Journal (`/journal` and `/journal/[slug]`) with Markdown/MDX + syntax highlighting
- [x] Build Contact (`/contact`) validated intake form and SEO (`sitemap.ts`, `robots.ts`)

## Phase 3 — Backend & Database *(Completed)*
- [x] Configure PostgreSQL connection + Prisma 6 schema (`prisma/schema.prisma`, 22 normalized models)
- [x] Add verified-only idempotent seed script (`prisma/seed.ts`)
- [x] Implement `lib/db/` repository layer with graceful fallback and Zod validation (`lib/validation/schemas.ts`)
- [x] Implement signed HS256 HTTP-only Auth (`lib/auth/session.ts`) + Next.js 16 `proxy.ts` protection
- [x] Connect Contact (`/api/contact`), Search (`/api/search`), Health (`/api/health`), Projects, Journal, and About routes to repository layer

## Phase 4 — Private Control Room (`/admin`) *(Completed)*
- [x] Secure login (`/admin/login`) + server-side `AdminShell` layout with `proxy.ts` & dynamic cookie checks
- [x] Profile, Education, Skills, Experience, and Achievements editors
- [x] Project + React Flow Architecture node/edge editor
- [x] Journal Markdown editor with Draft/Publish workflow
- [x] Contact Message inbox + Site Settings manager
- [x] Connected `/about` and public repositories to CMS-managed fields

## Phase 5 — Engineering Playground (`/playground`) *(Completed)*
- [x] Algorithm Visualizer (Linear/Binary Search, Bubble/Selection/Insertion/Merge/Quick Sort, BFS, DFS, Dijkstra) with play/pause/step/reset/speed/custom input & complexity badges
- [x] Data Structure Lab (Array, Linked List, Stack, Queue, Hash Map, BST, Min-Heap, Graph)
- [x] Isolated SQLite WASM SQL Playground (`SELECT`, `WHERE`, `ORDER BY`, `GROUP BY`, `JOIN`, `INSERT`, `UPDATE`, `DELETE`)

## Phase 6 — AI Portfolio Assistant & External Integrations *(Completed)*
- [x] GitHub API service (`/api/github`) with DB/memory caching, timestamps, and rate-limit handling
- [x] Extensible LeetCode/external adapter slot with honest unavailable fallback
- [x] Vercel AI SDK streaming `/api/assistant` + `AssistantDrawer` grounded strictly on verified DB content + rate limiting

## Phase 7 — Quality, Security & Deployment Readiness *(Completed)*
- [x] Security hardening: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, rate limiting, and safe Prisma error mapping
- [x] Full unit tests (9/9), `tsc`, `eslint`, `next build`, and Playwright E2E checks across Phases 1–7
- [x] Owner public-content approval checklist generated (`PUBLIC_DISCLOSURE_CHECKLIST.md`) — awaiting owner approval before public deployment

---

## Emergent vs. Antigravity Division of Work

| Workstream | Tool | Output Destination |
| --- | --- | --- |
| Alternative Command Center compositions & visual experiments | **Emergent** | Prototype branch/folder -> reviewed & refactored into `components/` |
| Playground micro-layout & card proportion exploration | **Emergent** | Visual reference -> refactored to `DESIGN_SYSTEM.md` tokens |
| Next.js App Router, Prisma, Auth, API routes, Security | **Antigravity** | `app/`, `lib/`, `prisma/` |
| Interactive React Flow, Playground Engines, AI & GitHub Services | **Antigravity** | `components/`, `lib/playground/`, `lib/ai/` |
| Testing (`tsc`, `eslint`, unit, Playwright E2E) & QA | **Antigravity** | `tests/` & CI checks |
