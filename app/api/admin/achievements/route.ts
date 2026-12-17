import { NextResponse, type NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/auth/admin-guard";
import { achievementInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.achievement.findMany({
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

  const parsed = achievementInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid achievement input." },
      { status: 400 }
    );
  }

  const item = await prisma.achievement.create({
    data: {
      title: parsed.data.title,
      issuer: parsed.data.issuer || null,
      category: parsed.data.category || null,
      description: parsed.data.description || null,
      proofUrl: parsed.data.proofUrl || null,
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

  const parsed = achievementInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid achievement id and fields are required." },
      { status: 400 }
    );
  }

  const item = await prisma.achievement.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      issuer: parsed.data.issuer || null,
      category: parsed.data.category || null,
      description: parsed.data.description || null,
      proofUrl: parsed.data.proofUrl || null,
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
    return NextResponse.json({ error: "Missing achievement id." }, { status: 400 });
  }

  await prisma.achievement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
