import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession, verifySameOrigin } from "@/lib/auth/session";
import { getPrisma } from "@/lib/db/prisma";

export async function guardAdminMutation(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return {
      error: NextResponse.json({ error: "Invalid request origin." }, { status: 403 }),
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }

  const prisma = getPrisma();
  if (!prisma) {
    return {
      error: NextResponse.json(
        {
          error:
            "PostgreSQL DATABASE_URL is not configured yet. Connect PostgreSQL to persist Control Room changes.",
        },
        { status: 503 }
      ),
    };
  }

  return { session, prisma };
}

export async function guardAdminRead() {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }
  const prisma = getPrisma();
  return { session, prisma };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
