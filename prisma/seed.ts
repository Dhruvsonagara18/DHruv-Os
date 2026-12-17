import { PrismaClient, ProjectStatus, TechCategory, VerificationState, PostStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { JOURNAL_ARTICLES } from "../lib/data/journal-data";
import { PROJECT_CASE_STUDIES } from "../lib/data/projects-data";

const prisma = new PrismaClient();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function inferTechCategory(name: string): TechCategory {
  const lower = name.toLowerCase();
  if (lower.includes("mysql") || lower.includes("postgres") || lower.includes("localstorage")) {
    return TechCategory.DATABASE;
  }
  if (lower.includes("react") || lower.includes("next") || lower.includes("express") || lower.includes("tailwind") || lower.includes("motion")) {
    return TechCategory.FRAMEWORK;
  }
  if (lower.includes("vercel")) {
    return TechCategory.CLOUD;
  }
  if (lower.includes("jwt")) {
    return TechCategory.CONCEPT;
  }
  return TechCategory.TOOL;
}

async function main() {
  // 1. Seed verified Profile baseline
  await prisma.profile.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      id: "primary",
      fullName: "Dhruv Sonagara",
      headline: "B.Tech Computer Science and Engineering student at SVNIT Surat",
      shortBio:
        "Building full-stack web systems, relational databases, and interactive engineering tools inside DHruv OS.",
      location: "SVNIT Surat, India",
      githubUrl: "https://github.com/Dhruvsonagara18",
      isPublic: true,
    },
  });

  // 2. Seed verified Education baseline
  const existingSvniEdu = await prisma.education.findFirst({
    where: { institution: { contains: "SVNIT" } },
  });
  if (!existingSvniEdu) {
    await prisma.education.create({
      data: {
        institution: "Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat",
        degree: "Bachelor of Technology (B.Tech)",
        department: "Computer Science and Engineering",
        location: "Surat, Gujarat, India",
        isCurrent: true,
        isPublished: true,
        sortOrder: 1,
      },
    });
  }

  // 3. Seed AdminUser only if ADMIN_SEED_EMAIL & ADMIN_SEED_PASSWORD are provided
  const seedEmail = process.env.ADMIN_SEED_EMAIL?.trim();
  const seedPassword = process.env.ADMIN_SEED_PASSWORD?.trim();
  if (seedEmail && seedPassword && seedPassword !== "replace-before-seeding") {
    const passwordHash = await bcrypt.hash(seedPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: seedEmail },
      update: { passwordHash },
      create: {
        email: seedEmail,
        name: "Dhruv Sonagara",
        passwordHash,
      },
    });
  }

  // 4. Seed verified starter projects & architecture nodes/edges
  for (let i = 0; i < PROJECT_CASE_STUDIES.length; i += 1) {
    const p = PROJECT_CASE_STUDIES[i];
    const saved = await prisma.project.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        tagline: p.tagline,
        summary: p.summary,
        problemStatement: p.problemStatement,
        motivation: p.motivation,
        frontendNotes: p.frontendNotes,
        backendNotes: p.backendNotes,
        databaseNotes: p.databaseNotes,
        apiNotes: p.apiNotes,
        challenges: p.challenges,
        decisions: p.decisions,
        solutions: p.solutions,
        futureImprovements: p.futureImprovements,
        status: p.status === "DEPLOYED" ? ProjectStatus.DEPLOYED : ProjectStatus.IN_PROGRESS,
        statusLabel: p.statusLabel,
        verificationState: VerificationState.VERIFIED_PUBLISHED,
        isFeatured: true,
        isPublished: true,
        demoUrl: p.liveUrl ?? null,
        repoUrl: p.repoUrl,
        repoName: p.repoName,
        timelineLabel: p.timelineLabel,
        sortOrder: i + 1,
      },
      create: {
        slug: p.slug,
        title: p.title,
        tagline: p.tagline,
        summary: p.summary,
        problemStatement: p.problemStatement,
        motivation: p.motivation,
        frontendNotes: p.frontendNotes,
        backendNotes: p.backendNotes,
        databaseNotes: p.databaseNotes,
        apiNotes: p.apiNotes,
        challenges: p.challenges,
        decisions: p.decisions,
        solutions: p.solutions,
        futureImprovements: p.futureImprovements,
        status: p.status === "DEPLOYED" ? ProjectStatus.DEPLOYED : ProjectStatus.IN_PROGRESS,
        statusLabel: p.statusLabel,
        verificationState: VerificationState.VERIFIED_PUBLISHED,
        isFeatured: true,
        isPublished: true,
        demoUrl: p.liveUrl ?? null,
        repoUrl: p.repoUrl,
        repoName: p.repoName,
        timelineLabel: p.timelineLabel,
        sortOrder: i + 1,
      },
    });

    // Replace child architecture & features cleanly so re-seeding is idempotent
    await prisma.projectFeature.deleteMany({ where: { projectId: saved.id } });
    await prisma.projectArchitectureNode.deleteMany({ where: { projectId: saved.id } });
    await prisma.projectArchitectureEdge.deleteMany({ where: { projectId: saved.id } });

    await prisma.projectFeature.createMany({
      data: p.features.map((f, idx) => ({
        projectId: saved.id,
        title: f.title,
        description: f.description,
        isCompleted: f.verifiedImplemented,
        sortOrder: idx + 1,
      })),
    });

    await prisma.projectArchitectureNode.createMany({
      data: p.architectureNodes.map((n) => ({
        projectId: saved.id,
        nodeKey: n.id,
        label: n.label,
        layer: n.layer,
        summary: n.summary,
        techStack: n.techStack,
        posX: n.x,
        posY: n.y,
      })),
    });

    await prisma.projectArchitectureEdge.createMany({
      data: p.architectureEdges.map((e) => ({
        projectId: saved.id,
        sourceKey: e.source,
        targetKey: e.target,
        label: e.label,
        animated: Boolean(e.animated),
      })),
    });

    for (const techName of p.stack) {
      const tech = await prisma.technology.upsert({
        where: { slug: slugify(techName) },
        update: {},
        create: {
          name: techName,
          slug: slugify(techName),
          category: inferTechCategory(techName),
          isPublished: true,
        },
      });
      await prisma.projectTechnology.upsert({
        where: {
          projectId_technologyId: {
            projectId: saved.id,
            technologyId: tech.id,
          },
        },
        update: {},
        create: {
          projectId: saved.id,
          technologyId: tech.id,
        },
      });
    }
  }

  // 5. Seed Journal Articles
  for (const article of JOURNAL_ARTICLES) {
    const category = await prisma.blogCategory.upsert({
      where: { slug: slugify(article.category) },
      update: { name: article.category },
      create: { name: article.category, slug: slugify(article.category) },
    });

    const savedPost = await prisma.blogPost.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        contentMdx: article.contentMarkdown,
        readingTimeMin: article.readingTimeMin,
        status: article.status === "PUBLISHED" ? PostStatus.PUBLISHED : PostStatus.DRAFT,
        categoryId: category.id,
        publishedAt: new Date(article.publishedAt),
      },
      create: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        contentMdx: article.contentMarkdown,
        readingTimeMin: article.readingTimeMin,
        status: article.status === "PUBLISHED" ? PostStatus.PUBLISHED : PostStatus.DRAFT,
        categoryId: category.id,
        publishedAt: new Date(article.publishedAt),
      },
    });

    for (const tagName of article.tags) {
      const tag = await prisma.blogTag.upsert({
        where: { slug: slugify(tagName) },
        update: { name: tagName },
        create: { name: tagName, slug: slugify(tagName) },
      });
      await prisma.blogPostTag.upsert({
        where: { postId_tagId: { postId: savedPost.id, tagId: tag.id } },
        update: {},
        create: { postId: savedPost.id, tagId: tag.id },
      });
    }
  }

  // 6. Seed default SiteSettings & ExternalIntegration placeholders
  await prisma.siteSetting.upsert({
    where: { key: "public_visibility" },
    update: {},
    create: {
      key: "public_visibility",
      value: {
        showIntelligence: true,
        showPlayground: true,
        showJournal: true,
        showAssistant: false,
      },
      description: "Module visibility switches managed via Private Control Room.",
    },
  });

  await prisma.externalIntegration.upsert({
    where: { provider: "GITHUB" },
    update: {},
    create: {
      provider: "GITHUB",
      username: process.env.GITHUB_USERNAME ?? "Dhruvsonagara18",
      isEnabled: false,
    },
  });

  console.log("DHruv OS seed completed (verified data only).");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
