# Changelog

All notable changes to **DHruv OS** are documented in this file.

## [1.0.0] — Phases 5–7: Security Hardening, Engineering Playground, AI Assistant, Telemetry & QA (Completed)
- **Security Hardening:** Added strict HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`) in `next.config.ts`, centralized sliding-window rate limiting (`lib/utils/rate-limit.ts`) with `Retry-After` headers, and safe database error sanitization (`lib/utils/safe-error.ts`).
- **Phase 5 — Engineering Playground (`/playground`):** Built pure TypeScript step generators and interactive `AlgorithmVisualizer` (10 algorithms), interactive `DataStructureLab` (8 structures), and isolated in-browser `sql.js` WASM `SqlPlayground` with local `/sql-wasm.wasm`.
- **Phase 6 — Developer Intelligence & AI Portfolio Assistant:** Built cached official GitHub REST telemetry (`lib/integrations/github.ts`, `/api/github`, `IntelligenceDashboard`) and Vercel AI SDK streaming assistant (`/api/assistant`, `lib/ai/provider.ts`, `lib/ai/knowledge.ts`, `AssistantDrawer`) grounded strictly on verified site records with graceful unavailable states.
- **Phase 7 — Quality & Disclosure Checklist:** Created `PUBLIC_DISCLOSURE_CHECKLIST.md`, added algorithm/rate-limit unit tests (`tests/unit/algorithms-and-ratelimit.test.ts`), and verified all 9 unit tests, `tsc`, `eslint`, `next build`, and `tests/e2e/phase5-6-7-verify.mjs` (`PHASE5_6_7_BROWSER_QA_PASSED`).

## [0.5.0] — Phase 4: Private Control Room CMS (Completed)
- Implemented 9 protected Control Room API route handlers (`/api/admin/profile`, `education`, `projects`, `technologies`, `experience`, `achievements`, `journal`, `messages`, `settings`) guarded by `guardAdminMutation` / `guardAdminRead` (HS256 session verification + same-origin CSRF check).
- Built responsive Control Room shell (`AdminShell`) and full CMS editors under `app/admin/(protected)/` for Profile, Education, Projects + React Flow nodes/edges, Skills Catalog (without arbitrary percentage bars), Experience & Achievements, Engineering Journal, Contact Inbox triage, and Site Settings.
- Connected `/about` (`getPublicProfileData`) to render published Education, Experience, Achievements, Skills, Resume, and Availability from PostgreSQL when connected.
- Fixed Next.js 16 `cacheComponents` build-time prerender redirect issue in `lib/auth/session.ts` by reading `cookies()` before inspecting `AUTH_SECRET`.
- Added Zod schema unit tests (`tests/unit/schemas.test.ts`) and Control Room E2E verification (`tests/e2e/phase4-verify.mjs`); all 5 unit tests, `tsc`, `eslint`, `next build`, and `PHASE4_BROWSER_QA_PASSED` succeeded.

## [0.4.0] — Phase 3: Backend, PostgreSQL Schema & Auth Security (Completed)
- Authored complete 22-model PostgreSQL schema in `prisma/schema.prisma` (`AdminUser`, `Profile`, `Education`, `Experience`, `Achievement`, `Certification`, `Technology`, `Project` + child architecture/feature tables, `BlogCategory`/`BlogPost`/`BlogTag`, `ContactMessage`, `Activity`, `SiteSetting`, `ExternalIntegration`, `AnalyticsEvent`).
- Authored idempotent verified-only `prisma/seed.ts` and generated Prisma Client (`v6.19.3`).
- Built shared Zod schemas (`lib/validation/schemas.ts`) and resilient PostgreSQL repositories (`lib/db/prisma.ts`, `lib/db/repositories/*`) with verified baseline fallback when `DATABASE_URL` is unconfigured.
- Implemented signed HS256 HTTP-only cookie authentication (`lib/auth/session.ts`), Next.js 16 `proxy.ts` route protection for `/admin/*`, `/api/auth/login|logout|session`, login rate limiting, same-origin CSRF checks, `/admin/login`, and authenticated `/admin` shell.
- Connected `/api/contact`, `/api/search`, `/api/health`, `/projects`, `/projects/[slug]`, `/journal`, `/journal/[slug]`, and `/about` to the repository layer.
- Verified `npm run test:unit`, `npm run typecheck`, `npm run lint`, `npm run build`, and `tests/e2e/phase3-verify.mjs` (`PHASE3_BROWSER_QA_PASSED`).

## [0.3.0] — Phase 2: Core Public Experience (Completed)
- Inspected `MovieBook`, `GRANTLY`, `portfolio`, and `portfolio-dhruv` in read-only mode to extract only verified architectural facts without inventing claims.
- Built **Project Intelligence** (`/projects` and `/projects/[slug]`) with filterable `ProjectExplorer`, detailed case studies (`MovieBook`, `GRANTLY`), and interactive `@xyflow/react` `ArchitectureCanvas` with layer filtering and node inspection.
- Built **Developer Intelligence** (`/intelligence`) with server-cached telemetry design and explicit honest unavailable states.
- Built **Engineering Journal** (`/journal` and `/journal/[slug]`) with category/tag/keyword filtering, reading time calculation, GFM Markdown rendering (`react-markdown`, `remark-gfm`, `rehype-highlight`), and syntax highlighting.
- Built **Contact** (`/contact` + `/api/contact`) with client/server input validation, honeypot spam guard, and in-memory IP rate limiting, plus `app/sitemap.ts` and `app/robots.ts`.
- Verified `tsc --noEmit`, `eslint`, `next build`, and `tests/e2e/phase2-verify.mjs` (`PHASE2_BROWSER_QA_PASSED`).

## [0.2.0] — Phase 1: Visual Foundation & Command Center (Completed)
- Implemented Dark (`#0B0D10`) and Light (`#F7F6F2`) CSS design token themes with zero-flash persistence (`ThemeProvider` + inline init script) and `MotionConfig reducedMotion="user"`.
- Built custom geometric `DO` monogram logo system (`DhruvMonogram`, `DhruvLogo`, `DhruvAppIcon`, `DhruvLoader`, `app/icon.svg`).
- Built shared UI component library (`Button`, `Card`, `Badge`, `Input`, `Textarea`, `Skeleton`, `EmptyState`, `ErrorState`).
- Implemented `TopNav` with active `layoutId` underline, responsive `MobileDrawer`, `Footer`, `ExpandableSearch` (hover-widening pill -> live `/api/search` categorized dropdown; mobile full-screen modal), and `Ctrl/Cmd + K` `CommandPalette`.
- Implemented Command Center homepage (`/`) with `WorkspaceInspector` (real OS console commands, module directory, verified manifest) and starter project/playground/intelligence routes (`/projects`, `/projects/[slug]`, `/playground`, `/intelligence`, `/journal`, `/about`, `/contact`, `/admin`).
- Verified `tsc --noEmit`, `eslint`, `next build`, and Playwright browser QA across 1440px, 1280px, 768px, and 390px viewports with dark/light themes and zero console errors.

## [0.1.0] — Phase 0: Project Foundation (Completed)
- Initialized isolated Git repository on `main` inside `DHruv-Os`.
- Authored core architectural and design documentation:
  - `PROJECT_BLUEPRINT.md`
  - `ARCHITECTURE.md`
  - `DESIGN_SYSTEM.md`
  - `DATABASE_SCHEMA.md`
  - `DEVELOPMENT_ROADMAP.md`
  - `ENVIRONMENT.md`
  - `DECISIONS.md`
- Scaffolded Next.js 16.5.3 (App Router), React 19.3.1, TypeScript, Tailwind CSS v4, and ESLint application shell.
- Added `/api/health` route, design tokens in `app/globals.css`, Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), and `.env.example`.
- Verified `npm run typecheck`, `npm run lint`, and `npm run build` pass with zero errors or warnings.
