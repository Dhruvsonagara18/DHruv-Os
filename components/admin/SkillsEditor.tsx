"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface TechItem {
  id: string;
  name: string;
  category: "LANGUAGE" | "FRAMEWORK" | "DATABASE" | "TOOL" | "CLOUD" | "CONCEPT";
  isFeaturedOnProfile: boolean;
  isPublished: boolean;
}

const CATEGORIES = [
  "LANGUAGE",
  "FRAMEWORK",
  "DATABASE",
  "TOOL",
  "CLOUD",
  "CONCEPT",
] as const;

export function SkillsEditor() {
  const [items, setItems] = useState<TechItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<TechItem["category"]>("FRAMEWORK");
  const [isFeaturedOnProfile, setIsFeaturedOnProfile] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/technologies");
      const data = await res.json();
      setDbConnected(Boolean(data.dbConnected));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Unable to load skills catalog.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/technologies")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setError("Unable to load skills catalog.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/technologies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          isFeaturedOnProfile,
          isPublished: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to add skill.");
        return;
      }
      setName("");
      setSuccess("Skill added to catalog (no arbitrary percentage bars).");
      await load();
    } catch {
      setError("Network error while adding skill.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item: TechItem) => {
    const res = await fetch("/api/admin/technologies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        name: item.name,
        category: item.category,
        isFeaturedOnProfile: !item.isFeaturedOnProfile,
        isPublished: item.isPublished,
      }),
    });
    if (res.ok) await load();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/technologies?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSuccess("Skill deleted.");
      await load();
    }
  };

  if (loading) return <Skeleton className="h-80 w-full rounded-[14px]" />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Skills &amp; Technology Catalog</CardTitle>
        </CardHeader>
        <CardContent>
          <AdminDbNotice dbConnected={dbConnected} />
          <AdminFeedback error={error} success={success} />

          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Technology / Skill Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. TypeScript, PostgreSQL, React"
                required
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="skill-category"
                  className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
                >
                  Category
                </label>
                <select
                  id="skill-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as TechItem["category"])
                  }
                  className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground focus:border-accent focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={isFeaturedOnProfile}
                onChange={(e) => setIsFeaturedOnProfile(e.target.checked)}
                className="h-4 w-4 accent-accent"
              />
              Feature on public `/about` profile
            </label>

            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={saving}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Add Skill
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Catalog Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState
              title="No skills loaded"
              description="Seed PostgreSQL or add verified technologies above to organize your skills by category."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-border bg-surface-elevated/60 p-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-display text-sm font-semibold text-foreground">
                      {item.name}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="mono">{item.category}</Badge>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(item)}
                        className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted hover:border-border-strong hover:text-foreground"
                      >
                        {item.isFeaturedOnProfile ? "Featured" : "Project-only"}
                      </button>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
