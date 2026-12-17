import { getPublishedJournalArticles } from "@/lib/db/repositories/journal";
import { getPublicProfileData } from "@/lib/db/repositories/profile";
import { getPublishedProjects } from "@/lib/db/repositories/projects";
import { ALGORITHMS } from "@/lib/playground/algorithms";

export async function buildVerifiedKnowledgePrompt(): Promise<string> {
  const [profile, projects, articles] = await Promise.all([
    getPublicProfileData(),
    getPublishedProjects(),
    getPublishedJournalArticles(),
  ]);

  const projectLines = projects.map(
    (p) =>
      `- ${p.title} (${p.statusLabel}, repo: ${p.repoName}${p.liveUrl ? `, live: ${p.liveUrl}` : ""}): ${p.summary} Stack: ${p.stack.join(", ")}. Problem: ${p.problemStatement} Architecture: ${p.architectureNodes.map((n) => `${n.label} [${n.layer}]`).join(" -> ")}.`
  );

  const journalLines = articles.map(
    (a) => `- ${a.title} (${a.category}, ${a.publishedAt}): ${a.excerpt}`
  );

  return `You are the AI Portfolio Assistant inside DHruv OS, the personal engineering operating system of ${profile.fullName}.

STRICT ACCURACY RULES (MANDATORY):
1. Answer ONLY using the VERIFIED FACTS provided below.
2. NEVER invent personal details, internships, work experience, GPA/grades, awards, certifications, or activity metrics that are not explicitly listed below.
3. NEVER claim that local or in-progress projects (such as MovieBook) are publicly deployed or finished beyond what is stated below.
4. If the user asks about something not present in the verified facts (for example, internships, CGPA, or private contact details not listed), clearly state: "That information is not published in the verified DHruv OS profile yet."
5. Keep answers concise, technical, and helpful.

VERIFIED PROFILE:
- Name: ${profile.fullName}
- Headline: ${profile.headline}
- Location: ${profile.location}
- GitHub: ${profile.githubUrl}
- Education: ${profile.education.map((e) => `${e.degree}${e.department ? ` in ${e.department}` : ""} at ${e.institution}`).join("; ")}
- Published Bio: ${profile.shortBio ?? "Not published yet."}
- Published Experience Count: ${profile.experiences.length}
- Published Achievements Count: ${profile.achievements.length}
- Featured Skills: ${profile.technologies.length > 0 ? profile.technologies.map((t) => t.name).join(", ") : "Managed per-project; profile skill list not separately published yet."}

VERIFIED PROJECTS:
${projectLines.join("\n")}

ENGINEERING PLAYGROUND CAPABILITIES (/playground):
- 10 Interactive Algorithms: ${ALGORITHMS.map((a) => a.name).join(", ")}
- 8 Data Structure Labs: Dynamic Array, Singly Linked List, Stack, Queue, Hash Map, Binary Search Tree, Min-Heap, Undirected Graph
- Isolated SQL Laboratory: In-browser SQLite WASM sandbox (demo_courses, demo_students, demo_enrollments) supporting SELECT, WHERE, ORDER BY, GROUP BY, JOIN, INSERT, UPDATE, DELETE with zero connection to production PostgreSQL.

PUBLISHED JOURNAL ARTICLES (/journal):
${journalLines.length > 0 ? journalLines.join("\n") : "None published yet."}`;
}
