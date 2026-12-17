# DHruv OS (`dhruv-os`)

An interactive personal engineering operating system, project laboratory, technical knowledge platform, and private content management system for **Dhruv Sonagara** (B.Tech Computer Science and Engineering, SVNIT Surat, India).

---

## Core Modules

1. **Command Center (`/`)** — Editorial identity shell, expandable search, `Ctrl/Cmd + K` command palette, theme system, and workspace switcher.
2. **Project Intelligence (`/projects`)** — Database-backed project case studies with interactive React Flow architecture exploration.
3. **Developer Intelligence (`/intelligence`)** — Cached GitHub and extensible platform telemetry with strict source attribution and honest unavailable states.
4. **Engineering Playground (`/playground`)** — Interactive algorithm visualizer, data structure laboratory, and isolated SQLite WASM SQL sandbox.
5. **AI Portfolio Assistant (`/api/assistant`)** — Streaming server-side Q&A grounded strictly on verified published website content.
6. **Engineering Journal (`/journal`)** — Technical notes, tutorials, and build logs in Markdown/MDX with syntax highlighting.
7. **Private Control Room (`/admin`)** — Authenticated CMS for managing profile, education, projects, skills, experience, journal, messages, and settings.

---

## Local Development

```powershell
# 1. Install dependencies
npm install

# 2. Copy environment template (optional until Phase 3)
Copy-Item .env.example .env.local

# 3. Start development server
npm run dev

# 4. Run quality checks
npm run typecheck
npm run lint
npm run build
```

---

## Project Documentation

- [Project Blueprint](./PROJECT_BLUEPRINT.md)
- [System Architecture](./ARCHITECTURE.md)
- [Design System](./DESIGN_SYSTEM.md)
- [Database Schema](./DATABASE_SCHEMA.md)
- [Development Roadmap](./DEVELOPMENT_ROADMAP.md)
- [Environment & Tooling](./ENVIRONMENT.md)
- [Architecture Decisions](./DECISIONS.md)
- [Changelog](./CHANGELOG.md)
