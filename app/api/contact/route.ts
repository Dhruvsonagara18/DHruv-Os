import { NextResponse, type NextRequest } from "next/server";
import { saveContactMessage } from "@/lib/db/repositories/contact";
import { contactInputSchema } from "@/lib/validation/schemas";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt < now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      {
        error: "Too many messages submitted recently. Please try again later.",
      },
      { status: 429 }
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
