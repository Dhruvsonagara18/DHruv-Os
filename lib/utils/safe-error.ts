import { NextResponse } from "next/server";

/**
 * Maps known Prisma/database error codes into safe HTTP JSON responses
 * without ever leaking connection strings, stack traces, or table internals.
 */
export function safeApiError(err: unknown, fallbackMessage: string) {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "A record with that unique slug or name already exists." },
        { status: 409 }
      );
    }
    if (code === "P2025") {
      return NextResponse.json(
        { error: "The requested record could not be found." },
        { status: 404 }
      );
    }
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
