# DHruv OS — Database Schema Plan

## 1. Database Engine & ORM
- **Engine:** PostgreSQL (free local Postgres or free-tier Neon / Supabase in cloud)
- **ORM:** Prisma ORM (`prisma/schema.prisma`)
- **Validation:** Zod schemas mirror Prisma input bounds

---

## 2. Entity Relationship Overview

All 21+ entities are organized into five logical domains:

### A. Identity, Security & Configuration
1. **`AdminUser`**: `id` (cuid), `email` (unique), `passwordHash`, `name`, `role` (`ADMIN`), `lastLoginAt`, `createdAt`, `updatedAt`.
2. **`Profile`**: `id`, `fullName`, `headline`, `shortBio`, `longBio`, `location`, `avatarUrl`, `resumeUrl`, `availabilityStatus`, `email`, `githubUrl`, `linkedinUrl`, `xUrl`, `websiteUrl`, `isPublic`, `updatedAt`.
3. **`SiteSetting`**: `id`, `key` (unique), `value` (Json), `description`, `updatedAt`.
4. **`ExternalIntegration`**: `id`, `provider` (`GITHUB`, `LEETCODE`, etc., unique), `username`, `isEnabled`, `cachedData` (Json), `lastSyncedAt`, `lastError`, `updatedAt`.

### B. Career, Education & Skills
5. **`Education`**: `id`, `institution`, `degree`, `department`, `location`, `startDate`, `endDate`, `isCurrent`, `gradeText`, `highlights` (String[]), `isPublished`, `sortOrder`, `createdAt`, `updatedAt`.
6. **`Experience`**: `id`, `company`, `role`, `employmentType`, `location`, `startDate`, `endDate`, `isCurrent`, `summary`, `highlights` (String[]), `isPublished`, `sortOrder`, `createdAt`, `updatedAt`.
7. **`Achievement`**: `id`, `title`, `issuer`, `achievedAt`, `description`, `proofUrl`, `category`, `isPublished`, `sortOrder`, `createdAt`, `updatedAt`.
8. **`Certification`**: `id`, `name`, `issuer`, `issuedAt`, `expiresAt`, `credentialId`, `credentialUrl`, `isPublished`, `sortOrder`, `createdAt`, `updatedAt`.
9. **`Technology`**: `id`, `name` (unique), `slug` (unique), `category` (`LANGUAGE`, `FRAMEWORK`, `DATABASE`, `TOOL`, `CLOUD`, `CONCEPT`), `iconName`, `isFeaturedOnProfile`, `isPublished`, `sortOrder`. *(Note: No arbitrary percentage proficiency bars.)*

### C. Project Intelligence (Module 2)
10. **`Project`**: `id`, `slug` (unique), `title`, `tagline`, `summary`, `problemStatement`, `motivation`, `frontendNotes`, `backendNotes`, `databaseNotes`, `apiNotes`, `challenges`, `decisions`, `solutions`, `futureImprovements`, `status` (`IDEA`, `IN_PROGRESS`, `DEPLOYED`, `ARCHIVED`), `isFeatured`, `isPublished`, `verificationState` (`VERIFIED_PUBLISHED`, `VERIFIED_UNPUBLISHED`, `DEMO`), `demoUrl`, `repoUrl`, `timelineLabel`, `startedAt`, `completedAt`, `sortOrder`, `createdAt`, `updatedAt`.
11. **`ProjectTechnology`**: Composite PK `(projectId, technologyId)` + `roleNote` (e.g., `"Primary Database"`).
12. **`ProjectImage`**: `id`, `projectId` (FK), `url`, `alt`, `caption`, `kind` (`SCREENSHOT`, `DIAGRAM`, `MOCKUP`), `sortOrder`.
13. **`ProjectFeature`**: `id`, `projectId` (FK), `title`, `description`, `isCompleted`, `sortOrder`.
14. **`ProjectArchitectureNode`**: `id`, `projectId` (FK), `nodeKey`, `label`, `layer` (`CLIENT`, `API`, `SERVICE`, `DATABASE`, `EXTERNAL`), `summary`, `techStack` (String[]), `posX`, `posY`. Unique `(projectId, nodeKey)`.
15. **`ProjectArchitectureEdge`**: `id`, `projectId` (FK), `sourceKey`, `targetKey`, `label`, `protocol`, `animated`.

### D. Engineering Journal (Module 6)
16. **`BlogCategory`**: `id`, `name` (unique), `slug` (unique), `description`.
17. **`BlogPost`**: `id`, `slug` (unique), `title`, `excerpt`, `contentMdx`, `coverImageUrl`, `readingTimeMin`, `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`), `categoryId` (FK, nullable), `publishedAt`, `createdAt`, `updatedAt`.
18. **`BlogTag`**: `id`, `name` (unique), `slug` (unique).
19. **`BlogPostTag`**: Composite PK `(postId, tagId)`.

### E. Operations, Messaging & Telemetry
20. **`ContactMessage`**: `id`, `senderName`, `senderEmail`, `subject`, `body`, `status` (`UNREAD`, `READ`, `REPLIED`, `ARCHIVED`), `ipHash`, `createdAt`, `updatedAt`.
21. **`Activity`**: `id`, `kind` (`PROJECT_UPDATE`, `ARTICLE_PUBLISHED`, `EXPERIMENT`, `MILESTONE`), `title`, `summary`, `referenceUrl`, `occurredAt`, `isPublished`, `createdAt`.
22. **`AnalyticsEvent`** *(Optional, privacy-respecting)*: `id`, `path`, `eventType`, `metadata` (Json), `createdAt`.

---

## 3. Indexing & Integrity Strategy

- Foreign keys use `onDelete: Cascade` on child project/post join records (`ProjectTechnology`, `ProjectImage`, `ProjectFeature`, `ProjectArchitectureNode`, `ProjectArchitectureEdge`, `BlogPostTag`).
- Indexes on `(isPublished, sortOrder)` for `Project`, `Education`, `Experience`, `(status, publishedAt)` for `BlogPost`, and `(status, createdAt)` for `ContactMessage`.
- Seed script (`prisma/seed.ts`) inserts **only** verified starting identity (`Dhruv Sonagara`, `B.Tech CSE`, `SVNIT Surat, India`), baseline `Technology` catalog entries, and clearly tagged `MovieBook` / `GRANTLY` starter records after repository inspection—never fabricated achievements or fake activity stats.
