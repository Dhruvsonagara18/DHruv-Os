"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Server,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import type { ProjectCaseStudy } from "@/lib/data/projects-data";

const ArchitectureCanvas = dynamic(
  () =>
    import("@/components/projects/ArchitectureCanvas").then(
      (mod) => mod.ArchitectureCanvas
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[420px] w-full rounded-[16px]" />,
  }
);

export function ProjectCaseStudyView({
  project,
}: {
  project: ProjectCaseStudy;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb & Status */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Project Intelligence
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mono">{project.timelineLabel}</Badge>
          <Badge
            variant={project.verification === "DEPLOYED" ? "success" : "accent"}
            dot
          >
            {project.statusLabel}
          </Badge>
        </div>
      </div>

      {/* Header */}
      <header className="space-y-4 border-b border-border pb-8">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-muted">
          <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>{project.repoName}</span>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {project.title}
        </h1>
        <p className="max-w-3xl text-lg leading-7 text-muted">
          {project.summary}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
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
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated"
          >
            View Source on GitHub
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-[#0B0D10] transition-colors hover:bg-accent-hover"
            >
              Open Live Deployment
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </header>

      {/* Interactive System Architecture */}
      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Interactive System Topology
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Architecture Explorer
            </h2>
          </div>
          <span className="font-mono text-xs text-muted">
            Verified from repository source files
          </span>
        </div>

        <ArchitectureCanvas
          nodesData={project.architectureNodes}
          edgesData={project.architectureEdges}
        />
      </section>

      {/* Problem & Motivation */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Problem Statement</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            {project.problemStatement}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Engineering Motivation</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            {project.motivation}
          </CardContent>
        </Card>
      </section>

      {/* Implementation Breakdown */}
      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Implementation Layers
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-accent">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <CardTitle className="text-base">Frontend Implementation</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted">
              {project.frontendNotes}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-accent">
                <Server className="h-4 w-4" aria-hidden="true" />
                <CardTitle className="text-base">Backend &amp; Runtime</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted">
              {project.backendNotes}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-success">
                <Database className="h-4 w-4" aria-hidden="true" />
                <CardTitle className="text-base">Database &amp; Persistence</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted">
              {project.databaseNotes}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-warning">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <CardTitle className="text-base">APIs &amp; Core Modules</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted">
              {project.apiNotes}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Verified Capabilities */}
      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Verified Capabilities
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {project.features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3 rounded-[14px] border border-border bg-surface p-4"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-success"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="font-display text-sm font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-xs leading-5 text-muted">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Challenges, Decisions & Future Roadmap */}
      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Technical Challenges</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            {project.challenges}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-accent" aria-hidden="true" />
              <CardTitle className="text-base">Engineering Decisions</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-muted">
            <p>{project.decisions}</p>
            <p className="border-t border-border pt-2 text-xs">
              <span className="font-medium text-foreground">Resolution:</span>{" "}
              {project.solutions}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-warning" aria-hidden="true" />
              <CardTitle className="text-base">Future Improvements</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted">
              {project.futureImprovements.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
