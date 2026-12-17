import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, GitBranch } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { STARTER_PROJECTS } from "@/lib/data/system-catalog";

export function generateStaticParams() {
  return STARTER_PROJECTS.map((project) => ({ slug: project.slug }));
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = STARTER_PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Projects
        </Link>
        <Badge
          variant={project.verification === "DEPLOYED" ? "success" : "warning"}
          dot
        >
          {project.statusLabel}
        </Badge>
      </div>

      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-muted">
          <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          {project.repoName}
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          {project.tagline}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {project.stack.map((tech) => (
            <Badge key={tech} variant="mono">
              {tech}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong"
          >
            GitHub Repository
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-accent px-4 py-2 text-sm font-medium text-[#0B0D10] transition-colors hover:bg-accent-hover"
            >
              Open Live Deployment
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>

      <div className="mt-10 grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verification Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted">{project.note}</p>
          </CardContent>
        </Card>

        <EmptyState
          title="Phase 2 Case Study & Interactive Architecture Diagram Pending"
          description="Detailed problem statement, database schema, API routes, engineering decisions, screenshots, and React Flow interactive system diagram will be populated only after inspecting the actual repository source code."
        />
      </div>
    </>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-24 w-full" />
          </div>
        }
      >
        <ProjectDetailContent params={params} />
      </Suspense>
    </div>
  );
}
