# DHruv OS — Pre-Deployment Public Disclosure & Security Checklist

> Per Project Rule #15 and Section 12, **do not deploy DHruv OS publicly without owner approval of the items below.**

---

## 1. Currently Publicly Visible Personal & Project Information

| Item | Status | Source |
| --- | --- | --- |
| **Name:** Dhruv Sonagara | Verified & Published | Owner baseline |
| **Education:** B.Tech Computer Science and Engineering, SVNIT Surat, India | Verified & Published | Owner baseline |
| **GitHub Profile:** `https://github.com/Dhruvsonagara18` | Verified & Published | Owner baseline |
| **Project 1 (`MovieBook`):** Local full-stack React + Vite + Express + MySQL 3NF DBMS app (`Dhruvsonagara18/MovieBook`) | Verified & Published | Inspected source repository |
| **Project 2 (`GRANTLY`):** Scholarship discovery SPA deployed at `https://grantly-peach.vercel.app/` (`Dhruvsonagara18/GRANTLY`) | Verified & Published | Inspected source repository |
| **Engineering Journal (2 Technical Notes):** Architecture & WASM SQL Sandbox articles | Published (Technical Notes) | Authored for DHruv OS |

---

## 2. Intentionally Unpublished / Held Back Until Owner Approval

The following items were found in reference desktop files (`portfolio-dhruv`) or left empty and are **NOT** exposed publicly unless you explicitly publish them in the Private Control Room (`/admin`):
- Secondary / Higher Secondary school names (`Abhilasha School`, `Alpha`) and scores (`98.50 PR`, `99.43 percentile JEE Main`, `8.3 CGPA`)
- Personal biography paragraphs, resume PDF (`Dhruv_Sonagara_CV.pdf`), portrait photo (`profile.jpeg`), direct email address, LinkedIn/X links
- Internships, work experience, awards, and certifications (currently 0 entries — honest empty state shown)
- LeetCode / coding platform statistics (currently disabled — honest unavailable state shown)

---

## 3. Security & Hardening Verification

- [x] **No secrets in frontend code:** All database URLs, `AUTH_SECRET`, `GITHUB_TOKEN`, and AI keys remain strictly server-side.
- [x] **Admin Control Room protection:** Next.js 16 `proxy.ts` + server-side `getAdminSession()` + `guardAdminMutation()` (HS256 HTTP-only cookie, `bcryptjs` cost 12, same-origin CSRF check, login rate limiting).
- [x] **SQL Playground isolation:** Runs 100% client-side in ephemeral `sql.js` WASM against `demo_*` tables; zero access to production PostgreSQL.
- [x] **Security Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` (`frame-ancestors 'none'`).
- [x] **Rate Limiting & Safe Errors:** Sliding-window rate limiters on `/api/contact`, `/api/auth/login`, `/api/github?refresh=1`, and `/api/assistant`; `safeApiError()` prevents Prisma stack trace leakage.
- [x] **GitHub & AI Graceful Fallbacks:** Site operates 100% independently when AI keys or external APIs are unavailable.
