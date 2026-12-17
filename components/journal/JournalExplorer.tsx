"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { JournalArticle } from "@/lib/data/journal-data";
import { cn } from "@/lib/utils/cn";

export function JournalExplorer({
  articles,
}: {
  articles: JournalArticle[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedTag, setSelectedTag] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const tags = useMemo(() => {
    const all = new Set<string>();
    for (const article of articles) {
      for (const tag of article.tags) all.add(tag);
    }
    return ["ALL", ...Array.from(all)];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (article.status !== "PUBLISHED") return false;
      if (selectedCategory !== "ALL" && article.category !== selectedCategory) {
        return false;
      }
      if (selectedTag !== "ALL" && !article.tags.includes(selectedTag)) {
        return false;
      }
      if (q) {
        const text = `${article.title} ${article.excerpt} ${article.tags.join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [articles, query, selectedCategory, selectedTag]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                selectedCategory === cat
                  ? "border-accent bg-accent-subtle text-foreground"
                  : "border-border bg-surface-elevated/60 text-muted hover:border-border-strong hover:text-foreground"
              )}
            >
              {cat === "ALL" ? "All Categories" : cat}
            </button>
          ))}
        </div>

        <div className="flex h-9 w-full items-center gap-2 rounded-[10px] border border-border bg-background/70 px-3 focus-within:border-accent lg:w-72">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes & tags..."
            aria-label="Search journal articles"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear journal search"
              className="text-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          Tags:
        </span>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setSelectedTag(tag)}
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors",
              selectedTag === tag
                ? "border-accent bg-accent-subtle text-foreground"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No matching engineering notes"
          description="Try clearing the active category, tag, or search query."
          action={
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSelectedTag("ALL");
                setQuery("");
              }}
              className="rounded-[10px] border border-border bg-surface-elevated px-4 py-2 text-xs font-medium text-foreground hover:border-border-strong"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((article) => (
            <Card
              key={article.slug}
              variant="interactive"
              className="group flex flex-col justify-between"
            >
              <div>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="accent">{article.category}</Badge>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {article.readingTimeMin} min read
                    </span>
                  </div>
                  <CardTitle className="mt-3 text-xl leading-snug transition-colors group-hover:text-accent">
                    <Link href={`/journal/${article.slug}`}>{article.title}</Link>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {article.excerpt}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {article.tags.map((tag) => (
                      <Badge key={tag} variant="mono">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </div>
              <CardFooter>
                <Link
                  href={`/journal/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
                >
                  Read Note
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="font-mono text-xs text-muted">
                  {article.publishedAt}
                </span>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
