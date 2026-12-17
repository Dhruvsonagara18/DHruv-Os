import { NextResponse } from "next/server";
import { isAuthConfigured } from "@/lib/auth/session";
import { checkDatabaseHealth } from "@/lib/db/prisma";

export async function GET() {
  const db = await checkDatabaseHealth();

  return NextResponse.json({
    status: "ok",
    app: "dhruv-os",
    phase: 3,
    database: db,
    authConfigured: isAuthConfigured(),
  });
}
