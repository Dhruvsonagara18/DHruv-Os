"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, GitBranch, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { ProjectCaseStudy } from "@/lib/data/projects-data";
import { cn } from "@/lib/utils/cn";

type StatusFilter = "ALL" | "DEPLOYED" | "LOCAL_FULLSTACK";

export function ProjectExplorer({
  projects,
}: {
  projects: ProjectCaseStudy[];
}) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [techFilter, setTechFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      for (const tech of project.stack) {
        counts.set(tech, (counts.get(tech) ?? 0) + 1);
      }
    }
    return ["ALL", ...Array.from(counts.keys()).slice(0, 8)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== "ALL" && project.status !== statusFilter) return false;
      if (techFilter !== "ALL" && !project.stack.includes(techFilter)) return false;
      if (q) {
        const text = `${project.title} ${project.tagline} ${project.summary} ${project.stack.join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, statusFilter, techFilter]);

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["ALL", "All Projects"],
              ["DEPLOYED", "Live Deployment"],
              ["LOCAL_FULLSTACK", "Local Full-Stack"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === value
                  ? "border-accent bg-accent-subtle text-foreground"
                  : "border-border bg-surface-elevated/60 text-muted hover:border-border-strong hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex h-9 w-full items-center gap-2 rounded-[10px] border border-border bg-background/70 px-3 focus-within:border-accent lg:w-72">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or stack..."
            aria-label="Filter projects"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear project filter"
              className="text-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Technology Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          Stack:
        </span>
        {techOptions.map((tech) => (
          <button
            key={tech}
            type="button"
            onClick={() => setTechFilter(tech)}
            className={cn(
              "rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors",
              techFilter === tech
                ? "border-accent bg-accent-subtle text-foreground"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
            )}
          >
            {tech}
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description="Clear the active status, stack, or keyword filters to view all verified projects."
          action={
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setTechFilter("ALL");
                setSearch("");
              }}
              className="rounded-[10px] border border-border bg-surface-elevated px-4 py-2 text-xs font-medium text-foreground hover:border-border-strong"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((project, index) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: index * 0.04 }}
              className="flex"
            >
              <Card
                variant="interactive"
                className="group flex w-full flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        variant={
                          project.verification === "DEPLOYED"
                            ? "success"
                            : "accent"
                        }
                        dot
                      >
                        {project.statusLabel}
                      </Badge>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                        <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.repoName}
                      </span>
                    </div>
                    <CardTitle className="mt-3 text-2xl transition-colors group-hover:text-accent">
                      {project.title}
                    </CardTitle>
                    <CardDescription>{project.tagline}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm leading-6 text-muted">
                      {project.summary}
                    </p>

                    <div className="rounded-[10px] border border-border bg-surface-elevated/60 px-3.5 py-2.5 font-mono text-[11px] text-muted">
                      {project.architectureNodes.length} Architecture Nodes •{" "}
                      {project.features.length} Verified Capabilities
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <Badge key={tech} variant="mono">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </div>

                <CardFooter>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
                  >
                    Open Case Study
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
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
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
