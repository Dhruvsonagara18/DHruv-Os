import { NextResponse } from "next/server";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { isAuthConfigured } from "@/lib/auth/session";
import { checkDatabaseHealth } from "@/lib/db/prisma";

export async function GET() {
  const db = await checkDatabaseHealth();
  const ai = getAiProviderStatus();

  return NextResponse.json({
    status: "ok",
    app: "dhruv-os",
    phase: 7,
    database: db,
    authConfigured: isAuthConfigured(),
    aiConfigured: ai.configured,
  });
}
