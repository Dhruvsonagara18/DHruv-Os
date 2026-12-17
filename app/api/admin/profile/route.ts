import { NextResponse, type NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/auth/admin-guard";
import { profileInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) {
    return NextResponse.json({ dbConnected: false, profile: null });
  }
  const profile = await prisma.profile.findUnique({ where: { id: "primary" } });
  return NextResponse.json({ dbConnected: true, profile });
}

export async function PUT(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = profileInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const saved = await prisma.profile.upsert({
    where: { id: "primary" },
    update: {
      fullName: data.fullName,
      headline: data.headline,
      shortBio: data.shortBio,
      longBio: data.longBio || null,
      location: data.location,
      avatarUrl: data.avatarUrl || null,
      availabilityStatus: data.availabilityStatus || null,
      email: data.email || null,
      githubUrl: data.githubUrl || null,
      linkedinUrl: data.linkedinUrl || null,
      xUrl: data.xUrl || null,
      websiteUrl: data.websiteUrl || null,
      resumeUrl: data.resumeUrl || null,
      isPublic: data.isPublic,
    },
    create: {
      id: "primary",
      fullName: data.fullName,
      headline: data.headline,
      shortBio: data.shortBio,
      longBio: data.longBio || null,
      location: data.location,
      avatarUrl: data.avatarUrl || null,
      availabilityStatus: data.availabilityStatus || null,
      email: data.email || null,
      githubUrl: data.githubUrl || null,
      linkedinUrl: data.linkedinUrl || null,
      xUrl: data.xUrl || null,
      websiteUrl: data.websiteUrl || null,
      resumeUrl: data.resumeUrl || null,
      isPublic: data.isPublic,
    },
  });

  return NextResponse.json({ ok: true, profile: saved });
}
