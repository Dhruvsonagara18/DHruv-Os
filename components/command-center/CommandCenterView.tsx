"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Command,
  Cpu,
  Database,
  FlaskConical,
  GitBranch,
  Layers,
} from "lucide-react";
import { DhruvMonogram } from "@/components/brand/DhruvBrand";
import { openCommandPalette } from "@/components/command-palette/CommandPalette";
import { InteractiveSignalDeck } from "@/components/command-center/InteractiveSignalDeck";
import { WorkspaceInspector } from "@/components/command-center/WorkspaceInspector";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  OWNER_IDENTITY,
  PLAYGROUND_TRACKS,
  STARTER_PROJECTS,
} from "@/lib/data/system-catalog";

export function CommandCenterView() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      {/* 1. Asymmetric Split Canvas */}
      <section className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 space-y-6 lg:col-span-7"
        >
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-border bg-surface px-3 py-1.5">
            <DhruvMonogram size={18} />
            <span className="font-mono text-[11px] uppercase leading-4 tracking-[0.08em] text-muted">
              {OWNER_IDENTITY.program} • {OWNER_IDENTITY.institution}
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              An engineering operating system built to evolve with real work.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted sm:text-lg">
              Welcome to <span className="text-foreground font-medium">DHruv OS</span> — the personal developer platform of{" "}
              <span className="text-foreground font-medium">{OWNER_IDENTITY.ownerName}</span>. Explore verified system architectures, interactive algorithm &amp; SQL laboratories, and technical notes in one keyboard-first environment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/projects"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-[#0B0D10] transition-colors hover:bg-accent-hover"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/playground"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-border bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated"
            >
              <FlaskConical className="h-4 w-4 text-accent" aria-hidden="true" />
              Launch Playground
            </Link>
            <Button
              variant="outline"
              size="lg"
              onClick={openCommandPalette}
              leftIcon={<Command className="h-4 w-4 text-accent" aria-hidden="true" />}
            >
              Command Palette
              <kbd className="ml-1 rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
                Ctrl K
              </kbd>
            </Button>
          </div>

          {/* Verified Baseline Strip (zero invented metrics) */}
          <div className="grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
            <div className="rounded-[12px] border border-border bg-surface/70 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                Identity
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-foreground">
                {OWNER_IDENTITY.ownerName}
              </p>
              <p className="text-xs text-muted">SVNIT Surat, India</p>
            </div>
            <div className="rounded-[12px] border border-border bg-surface/70 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                Architecture
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-foreground">
                7 Core Modules
              </p>
              <p className="text-xs text-muted">Full-stack Next.js + Prisma</p>
            </div>
            <div className="rounded-[12px] border border-border bg-surface/70 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                Verification Rule
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-success">
                100% Grounded
              </p>
              <p className="text-xs text-muted">No fabricated stats or claims</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-5"
        >
          <WorkspaceInspector />
        </motion.div>
      </section>

      <InteractiveSignalDeck />

      {/* 2. Asymmetric Project Intelligence Strip */}
      <section className="mt-16 space-y-6 lg:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
              Module 02 • Project Intelligence
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Starting Project References
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
          >
            View Project Index
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {STARTER_PROJECTS.map((project, index) => {
            const isPrimarySpan = index === 0;
            return (
              <Card
                key={project.slug}
                variant="interactive"
                className={
                  isPrimarySpan
                    ? "flex min-w-0 flex-col justify-between lg:col-span-7"
                    : "flex min-w-0 flex-col justify-between lg:col-span-5"
                }
              >
                <div>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        variant={
                          project.verification === "DEPLOYED"
                            ? "success"
                            : "warning"
                        }
                        dot
                      >
                        {project.statusLabel}
                      </Badge>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                        <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.repoName}
                      </span>
                    </div>
                    <CardTitle className="mt-3 text-xl sm:text-2xl">
                      {project.title}
                    </CardTitle>
                    <CardDescription>{project.tagline}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Architectural placeholder illustration (never a fake screenshot) */}
                    <div className="flex items-center justify-between rounded-[12px] border border-border bg-surface-elevated/70 px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface">
                          {isPrimarySpan ? (
                            <Database className="h-4 w-4 text-accent" aria-hidden="true" />
                          ) : (
                            <Layers className="h-4 w-4 text-success" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-foreground">
                            {isPrimarySpan
                              ? "Client -> Express API -> MySQL"
                              : "Deployed Scholarship Application"}
                          </p>
                          <p className="text-xs text-muted">
                            {project.note}
                          </p>
                        </div>
                      </div>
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
                    Inspect Case Study
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <div className="flex items-center gap-3">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Repo
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-success transition-colors hover:underline"
                      >
                        Live
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 3. Playground & Intelligence Dual Band */}
      <section className="mt-12 grid gap-6 lg:mt-14 lg:grid-cols-12">
        {/* Engineering Playground Preview */}
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                Module 04 • Engineering Playground
              </p>
              <Badge variant="mono">Interactive Lab</Badge>
            </div>
            <CardTitle className="mt-1 text-xl">
              Algorithms, Data Structures &amp; Isolated SQL Sandbox
            </CardTitle>
            <CardDescription>
              Step-by-step algorithm execution, mutable structure state labs, and an in-browser SQLite WASM sandbox safely isolated from production storage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-3">
              {PLAYGROUND_TRACKS.map((track) => (
                <Link
                  key={track.id}
                  href={`/playground#${track.id}`}
                  className="flex flex-col justify-between rounded-[12px] border border-border bg-surface-elevated/60 p-3.5 transition-colors hover:border-border-strong hover:bg-surface-elevated"
                >
                  <div>
                    <p className="font-display text-sm font-semibold text-foreground">
                      {track.title}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-muted">
                      {track.items.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                    Open Lab
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Intelligence, Journal & Control Room */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <Card variant="interactive" className="flex-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                  <Activity className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Developer Intelligence
                </span>
                <Badge variant="success" dot>Live Cached API</Badge>
              </div>
              <CardTitle className="mt-2 text-lg">
                Real Telemetry, Honest Fallbacks
              </CardTitle>
              <CardDescription>
                GitHub and coding-platform adapters connect via server-side caching with source timestamps—never placeholder charts.
              </CardDescription>
            </CardHeader>
            <CardFooter className="py-3">
              <Link
                href="/intelligence"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover"
              >
                Inspect Telemetry Architecture
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/journal"
              className="group flex flex-col justify-between rounded-[14px] border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated/60"
            >
              <div className="space-y-1.5">
                <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
                <p className="font-display text-sm font-semibold text-foreground">
                  Engineering Journal
                </p>
                <p className="text-xs text-muted">
                  MDX notes, architecture logs &amp; study write-ups.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-muted group-hover:text-foreground">
                Open Journal <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/about"
              className="group flex flex-col justify-between rounded-[14px] border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated/60"
            >
              <div className="space-y-1.5">
                <Cpu className="h-4 w-4 text-success" aria-hidden="true" />
                <p className="font-display text-sm font-semibold text-foreground">
                  Verified Profile
                </p>
                <p className="text-xs text-muted">
                  Academic context &amp; Control Room CMS roadmap.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-muted group-hover:text-foreground">
                View About <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
