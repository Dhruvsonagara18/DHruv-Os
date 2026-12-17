import { NextResponse, type NextRequest } from "next/server";
import {
  guardAdminMutation,
  guardAdminRead,
  slugify,
} from "@/lib/auth/admin-guard";
import { safeApiError } from "@/lib/utils/safe-error";
import { projectInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.project.findMany({
    include: {
      technologies: { include: { technology: true } },
      architectureNodes: true,
      architectureEdges: true,
    },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json({ dbConnected: true, items });
}

export async function POST(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const created = await prisma.project.create({
      data: {
        slug: d.slug,
        title: d.title,
        tagline: d.tagline,
        summary: d.summary,
        problemStatement: d.problemStatement,
        motivation: d.motivation,
        frontendNotes: d.frontendNotes || null,
        backendNotes: d.backendNotes || null,
        databaseNotes: d.databaseNotes || null,
        apiNotes: d.apiNotes || null,
        challenges: d.challenges || null,
        decisions: d.decisions || null,
        solutions: d.solutions || null,
        futureImprovements: d.futureImprovements,
        status: d.status,
        statusLabel: d.statusLabel,
        verificationState: d.verificationState,
        isFeatured: d.isFeatured,
        isPublished: d.isPublished,
        demoUrl: d.demoUrl || null,
        repoUrl: d.repoUrl || null,
        repoName: d.repoName || null,
        timelineLabel: d.timelineLabel || null,
      },
    });

    if (d.technologyNames?.length) {
      for (const techName of d.technologyNames) {
        const tech = await prisma.technology.upsert({
          where: { slug: slugify(techName) },
          update: {},
          create: { name: techName, slug: slugify(techName), isPublished: true },
        });
        await prisma.projectTechnology.create({
          data: { projectId: created.id, technologyId: tech.id },
        });
      }
    }

    if (d.architectureNodes?.length) {
      await prisma.projectArchitectureNode.createMany({
        data: d.architectureNodes.map((n) => ({
          projectId: created.id,
          nodeKey: n.nodeKey,
          label: n.label,
          layer: n.layer,
          summary: n.summary,
          techStack: n.techStack,
          posX: n.posX,
          posY: n.posY,
        })),
      });
    }

    if (d.architectureEdges?.length) {
      await prisma.projectArchitectureEdge.createMany({
        data: d.architectureEdges.map((e) => ({
          projectId: created.id,
          sourceKey: e.sourceKey,
          targetKey: e.targetKey,
          label: e.label,
          animated: e.animated,
        })),
      });
    }

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (err) {
    return safeApiError(err, "Unable to create project.");
  }
}

export async function PATCH(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid project id and payload are required." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updated = await prisma.project.update({
    where: { id: d.id },
    data: {
      slug: d.slug,
      title: d.title,
      tagline: d.tagline,
      summary: d.summary,
      problemStatement: d.problemStatement,
      motivation: d.motivation,
      frontendNotes: d.frontendNotes || null,
      backendNotes: d.backendNotes || null,
      databaseNotes: d.databaseNotes || null,
      apiNotes: d.apiNotes || null,
      challenges: d.challenges || null,
      decisions: d.decisions || null,
      solutions: d.solutions || null,
      futureImprovements: d.futureImprovements,
      status: d.status,
      statusLabel: d.statusLabel,
      verificationState: d.verificationState,
      isFeatured: d.isFeatured,
      isPublished: d.isPublished,
      demoUrl: d.demoUrl || null,
      repoUrl: d.repoUrl || null,
      repoName: d.repoName || null,
      timelineLabel: d.timelineLabel || null,
    },
  });

  if (d.technologyNames) {
    await prisma.projectTechnology.deleteMany({ where: { projectId: updated.id } });
    for (const techName of d.technologyNames) {
      const tech = await prisma.technology.upsert({
        where: { slug: slugify(techName) },
        update: {},
        create: { name: techName, slug: slugify(techName), isPublished: true },
      });
      await prisma.projectTechnology.create({
        data: { projectId: updated.id, technologyId: tech.id },
      });
    }
  }

  if (d.architectureNodes) {
    await prisma.projectArchitectureNode.deleteMany({
      where: { projectId: updated.id },
    });
    if (d.architectureNodes.length > 0) {
      await prisma.projectArchitectureNode.createMany({
        data: d.architectureNodes.map((n) => ({
          projectId: updated.id,
          nodeKey: n.nodeKey,
          label: n.label,
          layer: n.layer,
          summary: n.summary,
          techStack: n.techStack,
          posX: n.posX,
          posY: n.posY,
        })),
      });
    }
  }

  if (d.architectureEdges) {
    await prisma.projectArchitectureEdge.deleteMany({
      where: { projectId: updated.id },
    });
    if (d.architectureEdges.length > 0) {
      await prisma.projectArchitectureEdge.createMany({
        data: d.architectureEdges.map((e) => ({
          projectId: updated.id,
          sourceKey: e.sourceKey,
          targetKey: e.targetKey,
          label: e.label,
          animated: e.animated,
        })),
      });
    }
  }

  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing project id." }, { status: 400 });
  }

  try {
    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return safeApiError(err, "Unable to delete project.");
  }
}
