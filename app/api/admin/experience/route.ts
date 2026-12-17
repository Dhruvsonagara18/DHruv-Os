import { NextResponse, type NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/auth/admin-guard";
import { experienceInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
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

  const parsed = experienceInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid experience input." },
      { status: 400 }
    );
  }

  const item = await prisma.experience.create({
    data: {
      company: parsed.data.company,
      role: parsed.data.role,
      employmentType: parsed.data.employmentType || null,
      location: parsed.data.location || null,
      summary: parsed.data.summary,
      highlights: parsed.data.highlights,
      isCurrent: parsed.data.isCurrent,
      isPublished: parsed.data.isPublished,
      sortOrder: parsed.data.sortOrder,
    },
  });
  return NextResponse.json({ ok: true, item }, { status: 201 });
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

  const parsed = experienceInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid experience id and fields are required." },
      { status: 400 }
    );
  }

  const item = await prisma.experience.update({
    where: { id: parsed.data.id },
    data: {
      company: parsed.data.company,
      role: parsed.data.role,
      employmentType: parsed.data.employmentType || null,
      location: parsed.data.location || null,
      summary: parsed.data.summary,
      highlights: parsed.data.highlights,
      isCurrent: parsed.data.isCurrent,
      isPublished: parsed.data.isPublished,
      sortOrder: parsed.data.sortOrder,
    },
  });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing experience id." }, { status: 400 });
  }

  await prisma.experience.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
