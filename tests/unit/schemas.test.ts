import assert from "node:assert/strict";
import test from "node:test";
import {
  contactInputSchema,
  educationInputSchema,
  journalInputSchema,
  projectInputSchema,
  siteSettingsInputSchema,
  technologyInputSchema,
} from "../../lib/validation/schemas";

test("contactInputSchema accepts valid submissions and rejects short messages", () => {
  const valid = contactInputSchema.safeParse({
    name: "Dhruv Reviewer",
    email: "reviewer@example.com",
    subject: "Architecture Review",
    message: "Checking server-side Zod validation rules for DHruv OS.",
  });
  assert.equal(valid.success, true);

  const invalid = contactInputSchema.safeParse({
    name: "A",
    email: "not-an-email",
    subject: "Hi",
    message: "Too short",
  });
  assert.equal(invalid.success, false);
});

test("projectInputSchema enforces lowercase slug format", () => {
  const badSlug = projectInputSchema.safeParse({
    slug: "Movie Book!",
    title: "MovieBook",
    tagline: "Movie discovery platform",
    summary: "Full-stack relational movie platform built with React and MySQL.",
    problemStatement: "Flat files cannot model normalized M:N movie relationships.",
    motivation: "Practice 3NF relational DBMS modeling and SQL views.",
    status: "IN_PROGRESS",
    statusLabel: "Local Build",
    verificationState: "VERIFIED_PUBLISHED",
    isFeatured: true,
    isPublished: true,
  });
  assert.equal(badSlug.success, false);

  const goodSlug = projectInputSchema.safeParse({
    slug: "moviebook-v2",
    title: "MovieBook",
    tagline: "Movie discovery platform",
    summary: "Full-stack relational movie platform built with React and MySQL.",
    problemStatement: "Flat files cannot model normalized M:N movie relationships.",
    motivation: "Practice 3NF relational DBMS modeling and SQL views.",
    status: "IN_PROGRESS",
    statusLabel: "Local Build",
    verificationState: "VERIFIED_PUBLISHED",
    isFeatured: true,
    isPublished: true,
  });
  assert.equal(goodSlug.success, true);
});

test("education, technology, journal, and settings schemas validate structured inputs", () => {
  assert.equal(
    educationInputSchema.safeParse({
      institution: "SVNIT Surat",
      degree: "B.Tech",
      department: "CSE",
      isCurrent: true,
      isPublished: true,
    }).success,
    true
  );

  assert.equal(
    technologyInputSchema.safeParse({
      name: "PostgreSQL",
      category: "DATABASE",
    }).success,
    true
  );

  assert.equal(
    journalInputSchema.safeParse({
      slug: "clean-architecture-notes",
      title: "Clean Architecture Notes",
      excerpt: "Notes on keeping database repositories separate from UI.",
      contentMdx: "## Section\n\nDetailed engineering explanation here.",
      status: "DRAFT",
      tags: ["Architecture", "Prisma"],
    }).success,
    true
  );

  assert.equal(
    siteSettingsInputSchema.safeParse({
      showIntelligence: true,
      showPlayground: true,
      showJournal: true,
      showAssistant: false,
      githubUsername: "Dhruvsonagara18",
      githubEnabled: false,
    }).success,
    true
  );
});
