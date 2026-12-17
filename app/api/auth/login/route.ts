import { NextResponse, type NextRequest } from "next/server";
import {
  getSessionCookieOptions,
  isAuthConfigured,
  signAdminToken,
  verifyPassword,
  verifySameOrigin,
} from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";
import { loginInputSchema } from "@/lib/validation/schemas";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkLoginRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Authentication secret (AUTH_SECRET) is not configured in the server environment.",
      },
      { status: 503 }
    );
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      {
        error:
          "PostgreSQL DATABASE_URL is not configured yet. Connect PostgreSQL and run seed before signing into the Control Room.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid login input.",
      },
      { status: 400 }
    );
  }

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
    });

    if (!admin) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await verifyPassword(
      parsed.data.password,
      admin.passwordHash
    );
    if (!passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await signAdminToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: "ADMIN",
    });

    const response = NextResponse.json({
      ok: true,
      user: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    });

    const cookieOpts = getSessionCookieOptions();
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify credentials against PostgreSQL right now." },
      { status: 503 }
    );
  }
}
