import { Suspense } from "react";
import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { Skeleton } from "@/components/ui/States";
import { getPublishedProjects } from "@/lib/db/repositories/projects";

export const metadata = {
  title: "Projects",
};

async function ProjectsList() {
  const projects = await getPublishedProjects();
  return <ProjectExplorer projects={projects} />;
}

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Module 02 • Project Intelligence
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Project Laboratory
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Verified engineering case studies inspected directly from source repositories, featuring interactive system architecture diagrams and documented trade-offs.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-72 w-full rounded-[14px]" />
            <Skeleton className="h-72 w-full rounded-[14px]" />
          </div>
        }
      >
        <ProjectsList />
      </Suspense>
    </div>
  );
}
