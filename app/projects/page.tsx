import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { STARTER_PROJECTS } from "@/lib/data/system-catalog";

export const metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Module 02 • Project Intelligence
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Project Laboratory
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Starting reference projects verified from owner context. Full database-driven case studies and interactive React Flow architecture graphs arrive in Phase 2 &amp; Phase 3.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {STARTER_PROJECTS.map((project) => (
          <Card key={project.slug} variant="interactive" className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={project.verification === "DEPLOYED" ? "success" : "warning"}
                    dot
                  >
                    {project.statusLabel}
                  </Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                    <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                    {project.repoName}
                  </span>
                </div>
                <CardTitle className="mt-3 text-2xl">{project.title}</CardTitle>
                <CardDescription>{project.tagline}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-6 text-muted">{project.note}</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((item) => (
                    <Badge key={item} variant="mono">
                      {item}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </div>
            <CardFooter>
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover"
              >
                Open Case Study Shell
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-3">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-foreground"
                >
                  GitHub <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-success hover:underline"
                  >
                    Live <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
