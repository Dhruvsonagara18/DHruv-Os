import { NextResponse, type NextRequest } from "next/server";
import {
  guardAdminMutation,
  guardAdminRead,
  slugify,
} from "@/lib/auth/admin-guard";
import { estimateReadingTime } from "@/lib/data/journal-data";
import { safeApiError } from "@/lib/utils/safe-error";
import { journalInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.blogPost.findMany({
    include: {
      category: true,
      tags: { include: { tag: true } },
    },
    orderBy: [{ updatedAt: "desc" }],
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

  const parsed = journalInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid article data." },
      { status: 400 }
    );
  }

  try {
    const d = parsed.data;
    let categoryId: string | null = null;
    if (d.categoryName) {
      const cat = await prisma.blogCategory.upsert({
        where: { slug: slugify(d.categoryName) },
        update: { name: d.categoryName },
        create: { name: d.categoryName, slug: slugify(d.categoryName) },
      });
      categoryId = cat.id;
    }

    const post = await prisma.blogPost.create({
      data: {
        slug: d.slug,
        title: d.title,
        excerpt: d.excerpt,
        contentMdx: d.contentMdx,
        readingTimeMin: estimateReadingTime(d.contentMdx),
        status: d.status,
        categoryId,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      },
    });

    for (const tagName of d.tags) {
      const tag = await prisma.blogTag.upsert({
        where: { slug: slugify(tagName) },
        update: { name: tagName },
        create: { name: tagName, slug: slugify(tagName) },
      });
      await prisma.blogPostTag.create({
        data: { postId: post.id, tagId: tag.id },
      });
    }

    return NextResponse.json({ ok: true, item: post }, { status: 201 });
  } catch (err) {
    return safeApiError(err, "Unable to create article.");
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

  const parsed = journalInputSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid article id and fields are required." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  let categoryId: string | null = null;
  if (d.categoryName) {
    const cat = await prisma.blogCategory.upsert({
      where: { slug: slugify(d.categoryName) },
      update: { name: d.categoryName },
      create: { name: d.categoryName, slug: slugify(d.categoryName) },
    });
    categoryId = cat.id;
  }

  const existing = await prisma.blogPost.findUnique({ where: { id: d.id } });
  const post = await prisma.blogPost.update({
    where: { id: d.id },
    data: {
      slug: d.slug,
      title: d.title,
      excerpt: d.excerpt,
      contentMdx: d.contentMdx,
      readingTimeMin: estimateReadingTime(d.contentMdx),
      status: d.status,
      categoryId,
      publishedAt:
        d.status === "PUBLISHED"
          ? existing?.publishedAt ?? new Date()
          : existing?.publishedAt ?? null,
    },
  });

  await prisma.blogPostTag.deleteMany({ where: { postId: post.id } });
  for (const tagName of d.tags) {
    const tag = await prisma.blogTag.upsert({
      where: { slug: slugify(tagName) },
      update: { name: tagName },
      create: { name: tagName, slug: slugify(tagName) },
    });
    await prisma.blogPostTag.create({
      data: { postId: post.id, tagId: tag.id },
    });
  }

  return NextResponse.json({ ok: true, item: post });
}

export async function DELETE(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing article id." }, { status: 400 });
  }

  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
