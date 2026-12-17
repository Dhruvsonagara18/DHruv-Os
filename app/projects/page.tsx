import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { PROJECT_CASE_STUDIES } from "@/lib/data/projects-data";

export const metadata = {
  title: "Projects",
};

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

      <ProjectExplorer projects={PROJECT_CASE_STUDIES} />
    </div>
  );
}
