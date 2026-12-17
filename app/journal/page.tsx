import { Suspense } from "react";
import { JournalExplorer } from "@/components/journal/JournalExplorer";
import { Skeleton } from "@/components/ui/States";
import { getPublishedJournalArticles } from "@/lib/db/repositories/journal";

export const metadata = {
  title: "Engineering Journal",
};

async function JournalList() {
  const articles = await getPublishedJournalArticles();
  return <JournalExplorer articles={articles} />;
}

export default function JournalPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Module 06 • Engineering Journal
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Engineering Notes &amp; Architecture Logs
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Technical write-ups documenting real architecture decisions, system boundaries, and engineering trade-offs behind DHruv OS.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64 w-full rounded-[14px]" />
            <Skeleton className="h-64 w-full rounded-[14px]" />
          </div>
        }
      >
        <JournalList />
      </Suspense>
    </div>
  );
}
