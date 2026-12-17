import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProjectCaseStudyView } from "@/components/projects/ProjectCaseStudyView";
import { Skeleton } from "@/components/ui/States";
import { PROJECT_CASE_STUDIES } from "@/lib/data/projects-data";
import { getPublishedProjectBySlug } from "@/lib/db/repositories/projects";

export function generateStaticParams() {
  return PROJECT_CASE_STUDIES.map((project) => ({ slug: project.slug }));
}

async function ProjectDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <ProjectCaseStudyView project={project} />;
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-[420px] w-full rounded-[16px]" />
        </div>
      }
    >
      <ProjectDetailLoader params={params} />
    </Suspense>
  );
}
