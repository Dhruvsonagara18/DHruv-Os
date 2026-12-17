import { NextResponse, type NextRequest } from "next/server";
import { GLOBAL_SEARCH_ENTRIES } from "@/lib/data/system-catalog";

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.trim().slice(0, 80).toLowerCase();

  if (!query) {
    return NextResponse.json({
      query: "",
      results: GLOBAL_SEARCH_ENTRIES.slice(0, 8),
      total: GLOBAL_SEARCH_ENTRIES.length,
    });
  }

  const terms = query.split(/\s+/).filter(Boolean);
  const results = GLOBAL_SEARCH_ENTRIES.filter((entry) => {
    const haystack = [
      entry.title.toLowerCase(),
      entry.subtitle.toLowerCase(),
      entry.category.toLowerCase(),
      ...entry.keywords,
    ].join(" ");

    return terms.every((term) => haystack.includes(term));
  });

  return NextResponse.json({
    query,
    results,
    total: results.length,
  });
}
