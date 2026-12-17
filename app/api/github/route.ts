import { NextResponse, type NextRequest } from "next/server";
import { getGitHubTelemetry } from "@/lib/integrations/github";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const force = request.nextUrl.searchParams.get("refresh") === "1";

  if (force) {
    const limit = checkRateLimit("github-refresh", ip, 4, 5 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Refresh rate limit reached. Try again in a few minutes." },
        { status: 429 }
      );
    }
  }

  const snapshot = await getGitHubTelemetry(force);
  return NextResponse.json(snapshot);
}
