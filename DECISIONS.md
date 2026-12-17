# DHruv OS — Architecture Decision Records (ADR)

## ADR-001: Isolate Git Repository Inside `DHruv-Os`
- **Context:** Inspecting `git status` initially resolved to `C:\Users\Tirth` (a parent directory `.git`), risking accidental tracking of unrelated personal OS files.
- **Decision:** Initialize a dedicated Git repository directly inside `C:\Users\Tirth\OneDrive\Desktop\DHruv-Os` on branch `main`.
- **Consequence:** Clean version history scoped strictly to `dhruv-os`, independent of existing Desktop portfolios (`portfolio`, `portfolio-dhruv`, `MovieBook`, `GRANTLY`).

## ADR-002: Next.js Monolith Over Separate Express Backend
- **Context:** Prompt asks to use Next.js capabilities first and avoid an unnecessary separate Express backend.
- **Decision:** Use Next.js App Router (Server Components, Server Actions, Route Handlers) + Prisma ORM for all backend operations.
- **Consequence:** Unified TypeScript types, simpler deployment on Vercel, and zero cross-origin/CORS complexity.

## ADR-003: Client-Side WASM SQLite for the SQL Playground
- **Context:** Module 4 requires a live SQL laboratory (`SELECT`, `JOIN`, `INSERT`, `UPDATE`, `DELETE`), while Section 11 strictly forbids running untrusted SQL against the production PostgreSQL database.
- **Decision:** Run the SQL Playground in an isolated, ephemeral browser sandbox (e.g., `sql.js` SQLite WASM) preloaded with clearly marked demonstration tables.
- **Consequence:** Zero security risk to production data, instant zero-latency query execution, and one-click dataset reset.

## ADR-004: Strict Verification & Unpublished Defaults for Personal Data
- **Context:** Only Dhruv Sonagara's name, B.Tech CSE status, SVNIT Surat location, and two repository pointers (`MovieBook`, `GRANTLY`) are verified at start.
- **Decision:** Implement explicit verification states in the schema and UI so missing fields remain unpublished or display neutral unavailable states rather than placeholder boasts.
- **Consequence:** Zero fabricated achievements or fake metrics; safe evolution via the Private Control Room.
