import { getPrisma } from "@/lib/db/prisma";
import {
  PROJECT_CASE_STUDIES,
  type ProjectCaseStudy,
} from "@/lib/data/projects-data";

export async function getPublishedProjects(): Promise<ProjectCaseStudy[]> {
  const prisma = getPrisma();
  if (!prisma) {
    return PROJECT_CASE_STUDIES;
  }

  try {
    const rows = await prisma.project.findMany({
      where: {
        isPublished: true,
        verificationState: "VERIFIED_PUBLISHED",
      },
      include: {
        technologies: { include: { technology: true } },
        features: { orderBy: { sortOrder: "asc" } },
        architectureNodes: true,
        architectureEdges: true,
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    });

    if (rows.length === 0) {
      return PROJECT_CASE_STUDIES;
    }

    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      tagline: row.tagline,
      summary: row.summary,
      repoName: row.repoName ?? `Dhruvsonagara18/${row.title}`,
      repoUrl: row.repoUrl ?? "https://github.com/Dhruvsonagara18",
      liveUrl: row.demoUrl ?? undefined,
      status: row.status === "DEPLOYED" ? "DEPLOYED" : "LOCAL_FULLSTACK",
      statusLabel: row.statusLabel,
      verification: row.status === "DEPLOYED" ? "DEPLOYED" : "VERIFIED",
      timelineLabel: row.timelineLabel ?? "Verified Project",
      stack: row.technologies.map((pt) => pt.technology.name),
      problemStatement: row.problemStatement,
      motivation: row.motivation,
      frontendNotes: row.frontendNotes ?? "Not documented yet.",
      backendNotes: row.backendNotes ?? "Not documented yet.",
      databaseNotes: row.databaseNotes ?? "Not documented yet.",
      apiNotes: row.apiNotes ?? "Not documented yet.",
      challenges: row.challenges ?? "Not documented yet.",
      decisions: row.decisions ?? "Not documented yet.",
      solutions: row.solutions ?? "Not documented yet.",
      futureImprovements: row.futureImprovements,
      features: row.features.map((f) => ({
        title: f.title,
        description: f.description,
        verifiedImplemented: f.isCompleted,
      })),
      architectureNodes: row.architectureNodes.map((n) => ({
        id: n.nodeKey,
        label: n.label,
        layer: n.layer,
        summary: n.summary,
        techStack: n.techStack,
        x: n.posX,
        y: n.posY,
      })),
      architectureEdges: row.architectureEdges.map((e) => ({
        id: e.id,
        source: e.sourceKey,
        target: e.targetKey,
        label: e.label,
        animated: e.animated,
      })),
    }));
  } catch {
    return PROJECT_CASE_STUDIES;
  }
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectCaseStudy | null> {
  const all = await getPublishedProjects();
  return all.find((project) => project.slug === slug) ?? null;
}
