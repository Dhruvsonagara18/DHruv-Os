import Link from "next/link";
import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { JournalArticle } from "@/lib/data/journal-data";

export function ArticleReader({
  article,
  related,
}: {
  article: JournalArticle;
  related: JournalArticle[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Engineering Journal
        </Link>
        <Badge variant="accent">{article.category}</Badge>
      </div>

      <header className="space-y-4 border-b border-border pb-8">
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
          {article.title}
        </h1>
        <p className="text-base leading-7 text-muted">{article.excerpt}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {article.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {article.readingTimeMin} min read
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {article.tags.map((tag) => (
            <Badge key={tag} variant="mono">
              {tag}
            </Badge>
          ))}
        </div>
      </header>

      <div className="mt-8 space-y-5 text-[15px] leading-7 text-muted">
        <Markdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            h2: ({ children }) => (
              <h2 className="mt-8 border-b border-border pb-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-6 font-display text-lg font-semibold text-foreground">
                {children}
              </h3>
            ),
            p: ({ children }) => <p className="leading-7 text-muted">{children}</p>,
            strong: ({ children }) => (
              <strong className="font-semibold text-foreground">{children}</strong>
            ),
            ul: ({ children }) => (
              <ul className="list-disc space-y-2 pl-6 text-muted">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal space-y-2 pl-6 text-muted">{children}</ol>
            ),
            pre: ({ children }) => (
              <pre className="overflow-x-auto rounded-[12px] border border-border-strong bg-surface p-4 font-mono text-xs leading-6">
                {children}
              </pre>
            ),
            code: ({ className, children, ...props }) => {
              const isBlock = Boolean(className);
              return isBlock ? (
                <code className={className} {...props}>
                  {children}
                </code>
              ) : (
                <code
                  className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[12px] text-foreground"
                  {...props}
                >
                  {children}
                </code>
              );
            },
          }}
        >
          {article.contentMarkdown}
        </Markdown>
      </div>

      {related.length > 0 ? (
        <section className="mt-14 border-t border-border pt-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            Related Engineering Notes
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/journal/${item.slug}`}
                className="group flex flex-col justify-between rounded-[14px] border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated/60"
              >
                <div>
                  <Badge variant="mono">{item.category}</Badge>
                  <p className="mt-2 font-display text-sm font-semibold text-foreground group-hover:text-accent">
                    {item.title}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-muted">
                  Read <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
