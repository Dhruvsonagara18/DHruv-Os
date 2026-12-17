# DHruv OS — Project Blueprint

> An interactive personal engineering operating system, project laboratory, technical knowledge platform, and private content management system for **Dhruv Sonagara**.

---

## 1. Identity & Verified Baseline

- **Project Name:** DHruv OS (`dhruv-os`)
- **Owner:** Dhruv Sonagara
- **Education Context:** B.Tech Computer Science and Engineering student, SVNIT Surat, India
- **Starting Reference Repositories (Migration Sources Only):**
  - `Dhruvsonagara18/MovieBook` — Movie discovery/review platform concept (React + Vite, Node.js + Express, MySQL)
  - `Dhruvsonagara18/GRANTLY` — Scholarship platform (`https://grantly-peach.vercel.app/`)

> **Strict Integrity Rule:** No personal achievements, internships, statistics, project features, or career milestones are fabricated. Uncollected sections remain unpublished or display neutral, honest states until verified by the owner via the Private Control Room.

---

## 2. Product Vision

DHruv OS is designed as a career-long engineering platform rather than a static portfolio. It combines:
1. **Personal Developer Operating System** — Keyboard-first Command Center (`Ctrl/Cmd + K`), expandable global search, theme system, and purposeful navigation.
2. **Engineering Intelligence Dashboard** — Real, cached external telemetry (GitHub, LeetCode when reliable, extensible adapters) with explicit source attribution and honest unavailable states.
3. **Interactive Project Laboratory** — Database-backed project case studies with interactive React Flow system architecture explorers.
4. **Technical Knowledge Platform** — MDX/Markdown Engineering Journal + interactive Algorithm, Data Structure, and sandboxed SQL Playgrounds.
5. **AI Portfolio Assistant** — Server-side, rate-limited streaming assistant grounded strictly in verified published website content.
6. **Private Control Room** — Authenticated CMS controlling profile, education, projects, skills, experience, achievements, journal, messages, and site settings.

---

## 3. Core Product Modules

| Module | Route / Area | Purpose |
| --- | --- | --- |
| **1. Command Center** | `/` & global shell | Editorial introduction, dynamic verified identity, expandable navbar search, `Ctrl/Cmd + K` command palette, quick navigation, theme switcher. |
| **2. Project Intelligence** | `/projects`, `/projects/[slug]` | Filterable project index and deep case studies (problem, architecture, schema, APIs, challenges, React Flow diagram, timeline, status). |
| **3. Developer Intelligence** | `/intelligence` | Cached GitHub repositories/activity and extensible coding-platform adapters with timestamps and fallback states. |
| **4. Engineering Playground** | `/playground` | Interactive Algorithm Visualizer, Data Structure Lab, and isolated SQL Playground (never connected to production DB). |
| **5. AI Portfolio Assistant** | `/api/assistant` + drawer/panel | Vercel AI SDK streaming Q&A strictly grounded on verified published content; gracefully disabled when no API key is configured. |
| **6. Engineering Journal** | `/journal`, `/journal/[slug]` | Technical writing with Markdown/MDX, syntax highlighting, categories, tags, search, reading time, and draft/published states. |
| **7. Private Control Room** | `/admin/*` | Protected CMS for all public entities, contact message triage, visibility states, and site configuration. |

---

## 4. Content Verification & Visibility Model

Every personal/career record distinguishes four states:
1. **Verified & Published** — Confirmed by Dhruv Sonagara and visible on public routes.
2. **Verified & Unpublished** — Stored in Control Room, hidden from public routes and AI context.
3. **Missing Information** — Prompts owner input before publication; omitted or shown as neutral placeholder.
4. **Demonstration Content** — Clearly labeled (e.g., SQL Playground dataset, sample architecture demo) and never presented as personal achievement.

---

## 5. AI Team & Tool Workflow

### Primary Engineering Environment: Google Antigravity
Antigravity owns the production repository (`dhruv-os`) and implements:
- Next.js App Router architecture, routing, and server/client boundaries.
- PostgreSQL + Prisma schema, migrations, and seed scripts.
- Authentication (`Auth.js`), session security, CSRF/rate-limiting, and Zod validation.
- Private Control Room CMS and API route handlers.
- Interactive playground algorithms, data structures, and sandboxed SQL engine.
- GitHub/external integrations, caching, and AI assistant grounding.
- Typechecking, linting, unit/integration/Playwright E2E tests, and browser QA.

### UI Experimentation Environment: Emergent
Emergent is used strictly as a supporting visual prototyping studio in isolated folders/branches for:
- Alternative Command Center / homepage visual compositions.
- Experimental card grids, bento proportions, and micro-interaction studies.
- Prototype screens for Project Intelligence or Playground layouts.

**Integration Rule:** Emergent never introduces a second backend or database. Useful UI patterns are reviewed, refactored to match `DESIGN_SYSTEM.md` tokens, and tested in Antigravity before entering `main`.

---

## 6. Technical Risks & Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| **OneDrive Sync Locking (`.next` / `node_modules`)** | Build failures or EBUSY file-lock errors on Windows under `OneDrive\Desktop`. | Keep `.next` clean when needed, avoid concurrent dev/build runs, and document moving repo outside OneDrive if locks persist. |
| **SQL Playground Security** | Arbitrary SQL execution risk against production PostgreSQL. | Execute SQL Playground entirely in an isolated in-memory/WASM client-side or ephemeral sandbox (`alasql` / `sql.js` WebAssembly SQLite) with zero connection to production DB. |
| **Unreliable External APIs (LeetCode / GitHub Rate Limits)** | Broken UI or fake-looking empty charts. | Server-side caching (`ExternalIntegration` / DB cache), strict rate-limit handling, source attribution, last-updated timestamps, and explicit unavailable states. |
| **AI Hallucination on Personal Facts** | Assistant inventing experience or claiming unfinished projects are complete. | Ground system prompt + retrieved context strictly on `published` DB records; instruct refusal/uncertainty when facts are missing; disable gracefully without API key. |
| **Paid Service Creep** | Unexpected hosting, DB, or LLM bills. | Free-first policy: local/free-tier Postgres (Neon/Supabase free tier or local Postgres), Vercel hobby tier, optional BYO AI key. |
| **React 19 / Next 16 Library Compatibility** | Peer dependency mismatches with React Flow, Motion, or Auth.js. | Verify each package in isolated installs and test production builds at every phase. |
