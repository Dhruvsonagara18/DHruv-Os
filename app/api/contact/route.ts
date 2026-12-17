import { NextResponse, type NextRequest } from "next/server";
import { saveContactMessage } from "@/lib/db/repositories/contact";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { contactInputSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  const limit = checkRateLimit("contact", ip, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many messages submitted recently. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "companyWebsite" in body &&
    typeof (body as { companyWebsite?: unknown }).companyWebsite === "string" &&
    (body as { companyWebsite: string }).companyWebsite.trim()
  ) {
    return NextResponse.json({ ok: true, accepted: true }, { status: 200 });
  }

  const parsed = contactInputSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors },
      { status: 400 }
    );
  }

  const saveResult = await saveContactMessage(parsed.data, ip);

  return NextResponse.json(
    {
      ok: true,
      persistence: saveResult.storageMode,
      id: saveResult.id,
      message: saveResult.persisted
        ? "Message saved to the DHruv OS Control Room database."
        : "Message validated successfully. Configure DATABASE_URL to persist directly into PostgreSQL.",
    },
    { status: 201 }
  );
}
