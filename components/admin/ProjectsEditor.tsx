"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface AdminProjectRow {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  problemStatement: string;
  motivation: string;
  status: "IDEA" | "IN_PROGRESS" | "DEPLOYED" | "ARCHIVED";
  statusLabel: string;
  verificationState: "VERIFIED_PUBLISHED" | "VERIFIED_UNPUBLISHED" | "DEMO";
  isFeatured: boolean;
  isPublished: boolean;
  demoUrl: string | null;
  repoUrl: string | null;
  repoName: string | null;
  timelineLabel: string | null;
  technologies?: { technology: { name: string } }[];
  architectureNodes?: {
    nodeKey: string;
    label: string;
    layer: "CLIENT" | "API" | "SERVICE" | "DATABASE" | "EXTERNAL";
    summary: string;
    techStack: string[];
    posX: number;
    posY: number;
  }[];
  architectureEdges?: {
    sourceKey: string;
    targetKey: string;
    label: string;
    animated: boolean;
  }[];
}

const DEFAULT_ARCH_NODES = JSON.stringify(
  [
    {
      nodeKey: "client",
      label: "Web Client",
      layer: "CLIENT",
      summary: "Frontend application layer",
      techStack: ["React", "TypeScript"],
      posX: 40,
      posY: 120,
    },
    {
      nodeKey: "api",
      label: "API Gateway",
      layer: "API",
      summary: "REST / Route Handlers",
      techStack: ["Next.js", "Zod"],
      posX: 340,
      posY: 120,
    },
  ],
  null,
  2
);

const DEFAULT_ARCH_EDGES = JSON.stringify(
  [{ sourceKey: "client", targetKey: "api", label: "HTTPS / JSON", animated: true }],
  null,
  2
);

export function ProjectsEditor() {
  const [items, setItems] = useState<AdminProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [summary, setSummary] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [motivation, setMotivation] = useState("");
  const [status, setStatus] = useState<AdminProjectRow["status"]>("IN_PROGRESS");
  const [statusLabel, setStatusLabel] = useState("In Progress");
  const [verificationState, setVerificationState] =
    useState<AdminProjectRow["verificationState"]>("VERIFIED_UNPUBLISHED");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [techCsv, setTechCsv] = useState("Next.js, TypeScript, PostgreSQL");
  const [nodesJson, setNodesJson] = useState(DEFAULT_ARCH_NODES);
  const [edgesJson, setEdgesJson] = useState(DEFAULT_ARCH_EDGES);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/projects");
      const data = await res.json();
      setDbConnected(Boolean(data.dbConnected));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/projects")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setError("Failed to load projects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setSlug("");
    setTitle("");
    setTagline("");
    setSummary("");
    setProblemStatement("");
    setMotivation("");
    setStatus("IN_PROGRESS");
    setStatusLabel("In Progress");
    setVerificationState("VERIFIED_UNPUBLISHED");
    setIsFeatured(false);
    setIsPublished(false);
    setRepoUrl("");
    setDemoUrl("");
    setTechCsv("Next.js, TypeScript, PostgreSQL");
    setNodesJson(DEFAULT_ARCH_NODES);
    setEdgesJson(DEFAULT_ARCH_EDGES);
  };

  const selectForEdit = (row: AdminProjectRow) => {
    setEditingId(row.id);
    setSlug(row.slug);
    setTitle(row.title);
    setTagline(row.tagline);
    setSummary(row.summary);
    setProblemStatement(row.problemStatement);
    setMotivation(row.motivation);
    setStatus(row.status);
    setStatusLabel(row.statusLabel);
    setVerificationState(row.verificationState);
    setIsFeatured(row.isFeatured);
    setIsPublished(row.isPublished);
    setRepoUrl(row.repoUrl ?? "");
    setDemoUrl(row.demoUrl ?? "");
    setTechCsv(
      row.technologies?.map((t) => t.technology.name).join(", ") ?? ""
    );
    setNodesJson(
      JSON.stringify(row.architectureNodes ?? [], null, 2)
    );
    setEdgesJson(
      JSON.stringify(row.architectureEdges ?? [], null, 2)
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    let parsedNodes: unknown[] = [];
    let parsedEdges: unknown[] = [];
    try {
      parsedNodes = JSON.parse(nodesJson || "[]");
      parsedEdges = JSON.parse(edgesJson || "[]");
    } catch {
      setError("Architecture Nodes/Edges must be valid JSON arrays.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/projects", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          slug,
          title,
          tagline,
          summary,
          problemStatement,
          motivation,
          status,
          statusLabel,
          verificationState,
          isFeatured,
          isPublished,
          repoUrl,
          demoUrl,
          technologyNames: techCsv
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          architectureNodes: parsedNodes,
          architectureEdges: parsedEdges,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save project.");
        return;
      }
      setSuccess(editingId ? "Project updated." : "Project created.");
      resetForm();
      await load();
    } catch {
      setError("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSuccess("Project deleted.");
      if (editingId === id) resetForm();
      await load();
    }
  };

  if (loading) return <Skeleton className="h-96 w-full rounded-[14px]" />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">
            {editingId ? "Edit Project & Architecture" : "Create Project"}
          </CardTitle>
          {editingId ? (
            <Button variant="ghost" size="sm" onClick={resetForm}>
              New Project
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          <AdminDbNotice dbConnected={dbConnected} />
          <AdminFeedback error={error} success={success} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Project Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Input
                label="URL Slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. moviebook"
                required
              />
            </div>

            <Input
              label="Tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              required
            />

            <Textarea
              label="Summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Textarea
                label="Problem Statement"
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                required
              />
              <Textarea
                label="Motivation"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="proj-status"
                  className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Status
                </label>
                <select
                  id="proj-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as AdminProjectRow["status"])
                  }
                  className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground"
                >
                  <option value="IDEA">IDEA</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="DEPLOYED">DEPLOYED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <Input
                label="Status Badge Label"
                value={statusLabel}
                onChange={(e) => setStatusLabel(e.target.value)}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="proj-verify"
                  className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Verification
                </label>
                <select
                  id="proj-verify"
                  value={verificationState}
                  onChange={(e) =>
                    setVerificationState(
                      e.target.value as AdminProjectRow["verificationState"]
                    )
                  }
                  className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground"
                >
                  <option value="VERIFIED_PUBLISHED">VERIFIED_PUBLISHED</option>
                  <option value="VERIFIED_UNPUBLISHED">VERIFIED_UNPUBLISHED</option>
                  <option value="DEMO">DEMO</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Repository URL"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
              <Input
                label="Live Demo URL (Optional)"
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
            </div>

            <Input
              label="Technologies (Comma-Separated)"
              value={techCsv}
              onChange={(e) => setTechCsv(e.target.value)}
            />

            <div className="grid gap-4 lg:grid-cols-2">
              <Textarea
                label="React Flow Nodes (JSON)"
                className="font-mono text-xs"
                value={nodesJson}
                onChange={(e) => setNodesJson(e.target.value)}
              />
              <Textarea
                label="React Flow Edges (JSON)"
                className="font-mono text-xs"
                value={edgesJson}
                onChange={(e) => setEdgesJson(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-6 text-sm text-foreground">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Featured on Command Center
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Published Publicly
              </label>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={saving}
                leftIcon={
                  editingId ? (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )
                }
              >
                {editingId ? "Update Project" : "Create Project"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Database Projects</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState
              title="No database projects loaded"
              description="Run npm run db:seed after configuring PostgreSQL to populate MovieBook and GRANTLY into the Control Room."
            />
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border bg-surface-elevated/60 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <Badge variant={item.isPublished ? "success" : "mono"}>
                        {item.statusLabel}
                      </Badge>
                      <Badge variant="mono">{item.verificationState}</Badge>
                    </div>
                    <p className="text-xs text-muted">{item.tagline}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => selectForEdit(item)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
