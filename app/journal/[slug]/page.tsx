import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArticleReader } from "@/components/journal/ArticleReader";
import { Skeleton } from "@/components/ui/States";
import { JOURNAL_ARTICLES } from "@/lib/data/journal-data";
import {
  getPublishedArticleBySlug,
  getPublishedJournalArticles,
} from "@/lib/db/repositories/journal";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.filter((a) => a.status === "PUBLISHED").map(
    (article) => ({ slug: article.slug })
  );
}

async function JournalDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const all = await getPublishedJournalArticles();
  const related = all.filter((a) => a.slug !== article.slug).slice(0, 2);

  return <ArticleReader article={article} related={related} />;
}

export default function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 sm:px-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <JournalDetailLoader params={params} />
    </Suspense>
  );
}
