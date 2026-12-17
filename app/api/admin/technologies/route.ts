import { NextResponse, type NextRequest } from "next/server";
import {
  guardAdminMutation,
  guardAdminRead,
  slugify,
} from "@/lib/auth/admin-guard";
import { technologyInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.technology.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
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

  const parsed = technologyInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid skill input." },
      { status: 400 }
    );
  }

  const item = await prisma.technology.create({
    data: {
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      category: parsed.data.category,
      isFeaturedOnProfile: parsed.data.isFeaturedOnProfile,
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

  const parsed = technologyInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid skill id and fields are required." },
      { status: 400 }
    );
  }

  const item = await prisma.technology.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      category: parsed.data.category,
      isFeaturedOnProfile: parsed.data.isFeaturedOnProfile,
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
    return NextResponse.json({ error: "Missing skill id." }, { status: 400 });
  }

  await prisma.technology.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
