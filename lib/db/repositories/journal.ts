import { getPrisma } from "@/lib/db/prisma";
import {
  JOURNAL_ARTICLES,
  estimateReadingTime,
  type JournalArticle,
} from "@/lib/data/journal-data";

export async function getPublishedJournalArticles(): Promise<JournalArticle[]> {
  const prisma = getPrisma();
  if (!prisma) {
    return JOURNAL_ARTICLES.filter((a) => a.status === "PUBLISHED");
  }

  try {
    const posts = await prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });

    if (posts.length === 0) {
      return JOURNAL_ARTICLES.filter((a) => a.status === "PUBLISHED");
    }

    return posts.map((post) => {
      const cat = post.category?.name;
      const category: JournalArticle["category"] =
        cat === "Systems" || cat === "Engineering Notes" ? cat : "Architecture";

      return {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category,
        tags: post.tags.map((t) => t.tag.name),
        publishedAt: (post.publishedAt ?? post.createdAt).toISOString().slice(0, 10),
        status: "PUBLISHED",
        readingTimeMin:
          post.readingTimeMin > 0
            ? post.readingTimeMin
            : estimateReadingTime(post.contentMdx),
        contentMarkdown: post.contentMdx,
      };
    });
  } catch {
    return JOURNAL_ARTICLES.filter((a) => a.status === "PUBLISHED");
  }
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<JournalArticle | null> {
  const articles = await getPublishedJournalArticles();
  return articles.find((a) => a.slug === slug) ?? null;
}
