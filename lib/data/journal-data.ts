export interface JournalArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: "Architecture" | "Systems" | "Engineering Notes";
  tags: string[];
  publishedAt: string;
  status: "PUBLISHED" | "DRAFT";
  readingTimeMin: number;
  contentMarkdown: string;
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const RAW_ARTICLES: Omit<JournalArticle, "readingTimeMin">[] = [
  {
    slug: "why-dhruv-os-is-database-driven",
    title: "Designing DHruv OS: Why a Database-Driven Engineering Platform Beats Static Templates",
    excerpt:
      "Architectural reasoning behind separating verified personal data, project case studies, and interactive system diagrams from React presentation components.",
    category: "Architecture",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Architecture"],
    publishedAt: "2026-12-17",
    status: "PUBLISHED",
    contentMarkdown: `## The Problem with Hardcoded Portfolios

Most developer portfolios hardcode project arrays, skill lists, and biography strings inside JSX files. Every time you finish an internship, ship a new system, or publish a technical write-up, you end up editing UI code and redeploying.

**DHruv OS** treats personal engineering data as structured, verifiable state rather than static markup.

## Key Architectural Boundaries

1. **Verification States:** Every record distinguishes \`VERIFIED_PUBLISHED\`, \`VERIFIED_UNPUBLISHED\`, and \`DEMO\` content so unconfirmed details never leak onto public routes.
2. **Typed Repository Layer:** Server Components query normalized PostgreSQL entities through Prisma repositories without exposing database credentials to client bundles.
3. **Interactive Architecture Maps:** Instead of static screenshots alone, each project defines typed nodes (\`CLIENT\`, \`API\`, \`SERVICE\`, \`DATABASE\`, \`EXTERNAL\`) rendered interactively via React Flow.

\`\`\`ts
// Example repository boundary separating public reads from draft records
export async function getPublishedProjects() {
  return prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
  });
}
\`\`\`

## Result

The interface remains decoupled from content updates—allowing the Private Control Room (\`/admin\`) to evolve DHruv OS across years of coursework, projects, and engineering notes without redesigning the application.`,
  },
  {
    slug: "sandboxing-sql-playground-with-wasm",
    title: "Sandboxing an Interactive SQL Playground Without Touching Production PostgreSQL",
    excerpt:
      "How ADR-003 isolates untrusted user SQL queries inside an ephemeral client-side SQLite WASM sandbox while preserving real relational query behavior.",
    category: "Systems",
    tags: ["SQL", "Security", "WebAssembly", "SQLite"],
    publishedAt: "2026-12-17",
    status: "PUBLISHED",
    contentMarkdown: `## Why Direct SQL Execution Is Dangerous

An engineering playground that lets visitors run \`SELECT\`, \`JOIN\`, \`GROUP BY\`, \`INSERT\`, \`UPDATE\`, and \`DELETE\` statements teaches real relational thinking. However, forwarding arbitrary SQL strings to an application's production PostgreSQL instance—even with a restricted role—creates unnecessary blast radius, latency, and connection-pool pressure.

## The Ephemeral WASM Sandbox Approach

As documented in \`DECISIONS.md\` (**ADR-003**), DHruv OS executes SQL Playground queries inside an isolated, browser-side SQLite WebAssembly engine initialized with clearly labeled demonstration tables:

- Zero network round-trips for query execution.
- Zero shared state between visitors (each browser session gets a clean in-memory database).
- One-click reset back to the seeded demonstration schema.

\`\`\`sql
-- Example multi-table analytical query supported in the isolated sandbox
SELECT
  c.department,
  COUNT(p.id) AS total_projects,
  ROUND(AVG(p.complexity_score), 1) AS avg_complexity
FROM demo_courses c
JOIN demo_projects p ON p.course_id = c.id
GROUP BY c.department
ORDER BY total_projects DESC;
\`\`\`

## Trade-offs

SQLite dialects differ slightly from PostgreSQL (for example, date functions and \`SERIAL\` vs \`INTEGER PRIMARY KEY\`), which we surface explicitly in the Playground documentation so learners understand both standard SQL and engine specifics.`,
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = RAW_ARTICLES.map((article) => ({
  ...article,
  readingTimeMin: estimateReadingTime(article.contentMarkdown),
}));
