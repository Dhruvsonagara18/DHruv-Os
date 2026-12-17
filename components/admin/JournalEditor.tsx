"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface AdminPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMdx: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  readingTimeMin: number;
  category: { name: string } | null;
  tags: { tag: { name: string } }[];
}

export function JournalEditor() {
  const [items, setItems] = useState<AdminPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryName, setCategoryName] = useState("Architecture");
  const [tagsCsv, setTagsCsv] = useState("Next.js, PostgreSQL");
  const [status, setStatus] = useState<AdminPostRow["status"]>("DRAFT");
  const [contentMdx, setContentMdx] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/journal");
      const data = await res.json();
      setDbConnected(Boolean(data.dbConnected));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Failed to load journal posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/journal")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setError("Failed to load journal posts.");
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
    setTitle("");
    setSlug("");
    setExcerpt("");
    setCategoryName("Architecture");
    setTagsCsv("Next.js, PostgreSQL");
    setStatus("DRAFT");
    setContentMdx("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/journal", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          slug,
          title,
          excerpt,
          contentMdx,
          status,
          categoryName,
          tags: tagsCsv
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save article.");
        return;
      }
      setSuccess(editingId ? "Article updated." : "Article saved.");
      resetForm();
      await load();
    } catch {
      setError("Network error while saving article.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full rounded-[14px]" />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl">
            {editingId ? "Edit Journal Article" : "Write Journal Article"}
          </CardTitle>
          {editingId ? (
            <Button variant="ghost" size="sm" onClick={resetForm}>
              New Draft
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          <AdminDbNotice dbConnected={dbConnected} />
          <AdminFeedback error={error} success={success} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Input
                label="Slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. indexing-postgresql-queries"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Category"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
              <Input
                label="Tags (Comma-Separated)"
                value={tagsCsv}
                onChange={(e) => setTagsCsv(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="post-status"
                  className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Publication State
                </label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as AdminPostRow["status"])
                  }
                  className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <Textarea
              label="Excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              required
            />

            <Textarea
              label="Markdown / MDX Content"
              className="min-h-[220px] font-mono text-xs"
              value={contentMdx}
              onChange={(e) => setContentMdx(e.target.value)}
              placeholder="## Architecture Notes..."
              required
            />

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
                {editingId ? "Update Article" : "Save Article"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Stored Articles</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState
              title="No database articles loaded"
              description="Seed PostgreSQL or create a draft above to manage Engineering Journal entries."
            />
          ) : (
            <div className="space-y-3">
              {items.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border bg-surface-elevated/60 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-semibold text-foreground">
                        {post.title}
                      </p>
                      <Badge
                        variant={
                          post.status === "PUBLISHED" ? "success" : "warning"
                        }
                      >
                        {post.status}
                      </Badge>
                    </div>
                    <p className="font-mono text-[11px] text-muted">
                      /{post.slug} • {post.readingTimeMin} min read
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingId(post.id);
                        setTitle(post.title);
                        setSlug(post.slug);
                        setExcerpt(post.excerpt);
                        setCategoryName(post.category?.name ?? "Architecture");
                        setTagsCsv(
                          post.tags.map((t) => t.tag.name).join(", ")
                        );
                        setStatus(post.status);
                        setContentMdx(post.contentMdx);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        await fetch(`/api/admin/journal?id=${post.id}`, {
                          method: "DELETE",
                        });
                        await load();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
