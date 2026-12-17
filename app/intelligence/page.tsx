import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Code2,
  Database,
  GitBranch,
  ShieldCheck,
} from "lucide-react";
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
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export const metadata = {
  title: "Developer Intelligence",
};

export default function IntelligencePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
            Module 03 • Developer Intelligence
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Engineering Telemetry
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted">
            Real external developer activity with strict source attribution, cache timestamps, and transparent unavailable states—never placeholder charts or invented statistics.
          </p>
        </div>
        <Badge variant="mono" dot>
          Live Sync: Phase 6
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* GitHub Integration Panel */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle className="text-lg">GitHub Activity Adapter</CardTitle>
              </div>
              <Badge variant="warning" dot>
                Awaiting Phase 6 Sync
              </Badge>
            </div>
            <CardDescription>
              Configured target account:{" "}
              <span className="font-mono text-foreground">
                @{OWNER_IDENTITY.githubHandle}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <EmptyState
              icon={<Activity className="h-5 w-5 text-accent" />}
              title="Live GitHub API Sync Not Yet Connected"
              description="Once Phase 6 activates server-side caching (/api/github) backed by PostgreSQL, this panel will display verified public repositories, language breakdown, stars, and last-synced timestamps."
              action={
                <a
                  href={OWNER_IDENTITY.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent"
                >
                  Open GitHub Profile Directly
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              }
            />
          </CardContent>
          <CardFooter className="font-mono text-[11px] text-muted">
            <span>Source: Official GitHub REST API</span>
            <span>Last Synced: Not synced yet</span>
          </CardFooter>
        </Card>

        {/* LeetCode / Extensible Adapter Panel */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-muted" aria-hidden="true" />
                <CardTitle className="text-lg">Coding Platform Adapter</CardTitle>
              </div>
              <Badge variant="mono">Unavailable</Badge>
            </div>
            <CardDescription>
              Problem-solving &amp; contest telemetry slot (e.g., LeetCode)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="No Verified Data Source Configured"
              description="External problem-solving counts remain hidden until a reliable, terms-compliant data source and owner handle are configured in Site Settings."
            />
          </CardContent>
          <CardFooter className="font-mono text-[11px] text-muted">
            <span>Adapter Status: Disabled</span>
            <span>Zero Fake Metrics</span>
          </CardFooter>
        </Card>
      </div>

      {/* Telemetry Integrity Guarantees */}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <Database className="h-4 w-4 text-accent" aria-hidden="true" />
            <CardTitle className="mt-2 text-base">Server-Side Caching</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            External responses are stored in the PostgreSQL{" "}
            <code className="font-mono text-xs text-foreground">
              ExternalIntegration
            </code>{" "}
            table with TTL validation to respect rate limits.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <Clock className="h-4 w-4 text-success" aria-hidden="true" />
            <CardTitle className="mt-2 text-base">Explicit Freshness</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            Every telemetry card surfaces its exact upstream source and{" "}
            <code className="font-mono text-xs text-foreground">
              lastSyncedAt
            </code>{" "}
            timestamp so stale data is never disguised as real-time.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <ShieldCheck className="h-4 w-4 text-warning" aria-hidden="true" />
            <CardTitle className="mt-2 text-base">Zero Secret Exposure</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted">
            <p>
              API tokens remain strictly in server environment variables and never enter browser JavaScript bundles.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
            >
              Inspect Verified Projects <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
