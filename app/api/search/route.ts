import { NextResponse, type NextRequest } from "next/server";
import { searchPublishedContent } from "@/lib/db/repositories/search";

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const results = await searchPublishedContent(rawQuery);

  return NextResponse.json({
    query: rawQuery.trim().slice(0, 80).toLowerCase(),
    results,
    total: results.length,
  });
}
