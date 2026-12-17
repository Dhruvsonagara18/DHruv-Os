import { NextResponse, type NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/auth/admin-guard";
import { siteSettingsInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) {
    return NextResponse.json({
      dbConnected: false,
      settings: {
        showIntelligence: true,
        showPlayground: true,
        showJournal: true,
        showAssistant: false,
        githubUsername: "Dhruvsonagara18",
        githubEnabled: false,
        seoTitle: "DHruv OS — Personal Engineering Operating System",
        seoDescription:
          "Interactive personal engineering operating system by Dhruv Sonagara.",
      },
    });
  }

  const [visibility, seo, github] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: "public_visibility" } }),
    prisma.siteSetting.findUnique({ where: { key: "seo_metadata" } }),
    prisma.externalIntegration.findUnique({ where: { provider: "GITHUB" } }),
  ]);

  const visVal = (visibility?.value as Record<string, unknown> | null) ?? {};
  const seoVal = (seo?.value as Record<string, unknown> | null) ?? {};

  return NextResponse.json({
    dbConnected: true,
    settings: {
      showIntelligence: Boolean(visVal.showIntelligence ?? true),
      showPlayground: Boolean(visVal.showPlayground ?? true),
      showJournal: Boolean(visVal.showJournal ?? true),
      showAssistant: Boolean(visVal.showAssistant ?? false),
      githubUsername: github?.username ?? "Dhruvsonagara18",
      githubEnabled: Boolean(github?.isEnabled ?? false),
      seoTitle:
        typeof seoVal.seoTitle === "string"
          ? seoVal.seoTitle
          : "DHruv OS — Personal Engineering Operating System",
      seoDescription:
        typeof seoVal.seoDescription === "string"
          ? seoVal.seoDescription
          : "Interactive personal engineering operating system by Dhruv Sonagara.",
    },
  });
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

  const parsed = siteSettingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await Promise.all([
    prisma.siteSetting.upsert({
      where: { key: "public_visibility" },
      update: {
        value: {
          showIntelligence: d.showIntelligence,
          showPlayground: d.showPlayground,
          showJournal: d.showJournal,
          showAssistant: d.showAssistant,
        },
      },
      create: {
        key: "public_visibility",
        value: {
          showIntelligence: d.showIntelligence,
          showPlayground: d.showPlayground,
          showJournal: d.showJournal,
          showAssistant: d.showAssistant,
        },
        description: "Public module visibility flags.",
      },
    }),
    prisma.siteSetting.upsert({
      where: { key: "seo_metadata" },
      update: {
        value: { seoTitle: d.seoTitle, seoDescription: d.seoDescription },
      },
      create: {
        key: "seo_metadata",
        value: { seoTitle: d.seoTitle, seoDescription: d.seoDescription },
        description: "Site-wide metadata configuration.",
      },
    }),
    prisma.externalIntegration.upsert({
      where: { provider: "GITHUB" },
      update: {
        username: d.githubUsername || "Dhruvsonagara18",
        isEnabled: d.githubEnabled,
      },
      create: {
        provider: "GITHUB",
        username: d.githubUsername || "Dhruvsonagara18",
        isEnabled: d.githubEnabled,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, settings: d });
}
