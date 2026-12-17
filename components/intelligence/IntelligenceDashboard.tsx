"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Clock,
  Code2,
  GitBranch,
  RefreshCw,
  Star,
} from "lucide-react";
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
import { EmptyState, Skeleton } from "@/components/ui/States";
import type { GitHubTelemetrySnapshot } from "@/lib/integrations/github";
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export function IntelligenceDashboard() {
  const [data, setData] = useState<GitHubTelemetrySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((res) => res.json())
      .then((json: GitHubTelemetrySnapshot) => {
        if (active) setData(json);
      })
      .catch(() => {
        if (active) {
          setData({
            available: false,
            source: "Official GitHub REST API",
            username: OWNER_IDENTITY.githubHandle,
            lastSyncedAt: null,
            fromCache: false,
            errorReason: "Unable to contact telemetry proxy endpoint.",
            repos: [],
            recentEvents: [],
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/github?refresh=1");
      if (res.ok) {
        const json = (await res.json()) as GitHubTelemetrySnapshot;
        setData(json);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* GitHub Telemetry Card */}
        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle className="text-lg">GitHub Activity Adapter</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                {data?.available ? (
                  <Badge variant="success" dot>
                    {data.fromCache ? "Cached Live Data" : "Live Synced"}
                  </Badge>
                ) : (
                  <Badge variant="warning" dot>
                    Unavailable
                  </Badge>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={refreshing}
                  onClick={handleRefresh}
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Sync
                </Button>
              </div>
            </div>
            <CardDescription>
              Source: Official GitHub REST API •{" "}
              <span className="font-mono text-foreground">
                @{data?.username ?? OWNER_IDENTITY.githubHandle}
              </span>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : !data?.available ? (
              <EmptyState
                icon={<Activity className="h-5 w-5 text-warning" />}
                title="GitHub Telemetry Currently Unavailable"
                description={
                  data?.errorReason ??
                  "External API could not be reached. No placeholder statistics are shown."
                }
                action={
                  <a
                    href={OWNER_IDENTITY.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent"
                  >
                    Open GitHub Directly
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                }
              />
            ) : (
              <>
                {data.repos.length === 0 ? (
                  <EmptyState
                    title="No Public Repositories Returned"
                    description="The official GitHub API returned zero public repositories for this handle."
                  />
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.repos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col justify-between rounded-[12px] border border-border bg-surface-elevated/60 p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate font-display text-sm font-semibold text-foreground group-hover:text-accent">
                              {repo.name}
                            </p>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                            {repo.description ?? "No repository description."}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-muted">
                          <span>{repo.language ?? "Mixed"}</span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 text-warning" />
                            {repo.stars}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {data.recentEvents.length > 0 ? (
                  <div className="space-y-2 border-t border-border pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      Recent Public Events
                    </p>
                    <div className="space-y-1.5">
                      {data.recentEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs"
                        >
                          <span className="text-foreground">
                            {ev.type.replace(/Event$/, "")} •{" "}
                            <span className="text-accent">{ev.repoName}</span>
                          </span>
                          <span className="text-[11px] text-muted">
                            {new Date(ev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </CardContent>

          <CardFooter className="font-mono text-[11px] text-muted">
            <span>Source: {data?.source ?? "Official GitHub REST API"}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {data?.lastSyncedAt
                ? `Synced ${new Date(data.lastSyncedAt).toLocaleString()}`
                : "Not synced"}
            </span>
          </CardFooter>
        </Card>

        {/* Coding Platform Adapter (Honest Unavailable State) */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-muted" aria-hidden="true" />
                <CardTitle className="text-lg">LeetCode Adapter</CardTitle>
              </div>
              <Badge variant="mono">Not Configured</Badge>
            </div>
            <CardDescription>
              Extensible problem-solving telemetry slot
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="No Reliable Official Endpoint Configured"
              description="Problem-solving counts and contest ratings remain hidden rather than relying on fragile unofficial scrapers or displaying fictional charts."
            />
          </CardContent>
          <CardFooter className="font-mono text-[11px] text-muted">
            <span>Adapter: Extensible</span>
            <span>Zero Fake Metrics</span>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
