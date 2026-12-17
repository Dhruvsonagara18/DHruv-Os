# DHruv OS — Environment & Tooling Documentation

## 1. Verified Local Development Environment

| Tool | Detected Version / Status | Notes |
| --- | --- | --- |
| **OS** | Windows | Workspace: `C:\Users\Tirth\OneDrive\Desktop\DHruv-Os` |
| **Node.js** | `v24.18.0` | Active |
| **npm** | `11.16.0` | Active |
| **Git** | `2.55.0.windows.2` | Isolated repo initialized on `main` |
| **Python** | `3.13.5` | Available for tooling/scripts |
| **GitHub CLI (`gh`)** | Not installed | Connect remote manually via `git remote add origin` |
| **Local `psql` / Docker** | Not installed | Phase 3 can use free-tier PostgreSQL (Neon/Supabase) or local Postgres installer |

---

## 2. Environment Variables (Planned `.env.example`)

All secrets remain strictly server-side. Never prefix secrets with `NEXT_PUBLIC_`.

```env
# --- Core Application ---
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# --- Database (Required from Phase 3 onward) ---
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/dhruv_os?schema=public"

# --- Authentication (Required from Phase 3 onward) ---
AUTH_SECRET="replace-with-32-byte-random-secret"
ADMIN_SEED_EMAIL="owner@example.com"
ADMIN_SEED_PASSWORD="replace-before-seeding"

# --- Optional External Integrations (Phase 6) ---
GITHUB_USERNAME="Dhruvsonagara18"
GITHUB_TOKEN=""

# --- Optional AI Assistant (Phase 6 - disabled cleanly if empty) ---
AI_PROVIDER="google"
AI_MODEL="gemini-2.5-flash"
GOOGLE_GENERATIVE_AI_API_KEY=""
OPENAI_API_KEY=""
```

---

## 3. Connecting GitHub Remote

Because `gh` CLI is not installed locally, connect your GitHub repository manually after creating an empty `dhruv-os` repository on GitHub (without initializing a README on GitHub):

```powershell
git remote add origin https://github.com/Dhruvsonagara18/dhruv-os.git
git branch -M main
git push -u origin main
```

---

## 4. Free-First Policy Notes

- **Local Development:** Zero paid services required.
- **Database (Phase 3):** Local PostgreSQL installation or free-tier Neon / Supabase PostgreSQL (subject to provider free-tier storage and compute hour limits).
- **Hosting (Phase 7):** Vercel Hobby tier (non-commercial personal site) + GitHub Free.
- **AI Assistant (Phase 6):** Optional free-tier API key (e.g., Google AI Studio free tier with rate limits); site remains 100% functional without any AI key.
