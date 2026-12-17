"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/States";

interface SettingsForm {
  showIntelligence: boolean;
  showPlayground: boolean;
  showJournal: boolean;
  showAssistant: boolean;
  githubUsername: string;
  githubEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
}

export function SettingsEditor() {
  const [form, setForm] = useState<SettingsForm>({
    showIntelligence: true,
    showPlayground: true,
    showJournal: true,
    showAssistant: false,
    githubUsername: "Dhruvsonagara18",
    githubEnabled: false,
    seoTitle: "DHruv OS — Personal Engineering Operating System",
    seoDescription:
      "Interactive personal engineering operating system by Dhruv Sonagara.",
  });
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        setDbConnected(Boolean(data.dbConnected));
        if (data.settings) setForm(data.settings);
      })
      .catch(() => setError("Unable to load site settings."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update settings.");
        return;
      }
      setSuccess("Site settings saved.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full rounded-[14px]" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Site Settings &amp; Integrations</CardTitle>
      </CardHeader>
      <CardContent>
        <AdminDbNotice dbConnected={dbConnected} />
        <AdminFeedback error={error} success={success} />

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              Module Visibility
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["showIntelligence", "Developer Intelligence (/intelligence)"],
                  ["showPlayground", "Engineering Playground (/playground)"],
                  ["showJournal", "Engineering Journal (/journal)"],
                  ["showAssistant", "AI Portfolio Assistant"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2.5 rounded-[10px] border border-border bg-surface-elevated/60 px-3.5 py-2.5 text-sm text-foreground"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-accent"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              External Integrations
            </p>
            <Input
              label="GitHub Username"
              value={form.githubUsername}
              onChange={(e) =>
                setForm({ ...form, githubUsername: e.target.value })
              }
            />
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.githubEnabled}
                onChange={(e) =>
                  setForm({ ...form, githubEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-accent"
              />
              Enable GitHub cached sync (Phase 6)
            </label>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              SEO Metadata
            </p>
            <Input
              label="Default Title"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              required
            />
            <Textarea
              label="Meta Description"
              value={form.seoDescription}
              onChange={(e) =>
                setForm({ ...form, seoDescription: e.target.value })
              }
              required
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={saving}
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Save Settings
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
