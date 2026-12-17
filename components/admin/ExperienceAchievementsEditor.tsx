"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface ExperienceRow {
  id: string;
  company: string;
  role: string;
  employmentType: string | null;
  summary: string;
  isCurrent: boolean;
  isPublished: boolean;
}

interface AchievementRow {
  id: string;
  title: string;
  issuer: string | null;
  category: string | null;
  description: string | null;
  isPublished: boolean;
}

export function ExperienceAchievementsEditor() {
  const [experiences, setExperiences] = useState<ExperienceRow[]>([]);
  const [achievements, setAchievements] = useState<AchievementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Experience form
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [summary, setSummary] = useState("");
  const [expPublished, setExpPublished] = useState(false);

  // Achievement form
  const [achTitle, setAchTitle] = useState("");
  const [achIssuer, setAchIssuer] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achPublished, setAchPublished] = useState(false);

  const load = useCallback(async () => {
    try {
      const [expRes, achRes] = await Promise.all([
        fetch("/api/admin/experience"),
        fetch("/api/admin/achievements"),
      ]);
      const expData = await expRes.json();
      const achData = await achRes.json();
      setDbConnected(Boolean(expData.dbConnected));
      setExperiences(Array.isArray(expData.items) ? expData.items : []);
      setAchievements(Array.isArray(achData.items) ? achData.items : []);
    } catch {
      setError("Failed to load experience & achievements.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/experience").then((r) => r.json()),
      fetch("/api/admin/achievements").then((r) => r.json()),
    ])
      .then(([expData, achData]) => {
        if (!active) return;
        setDbConnected(Boolean(expData.dbConnected));
        setExperiences(Array.isArray(expData.items) ? expData.items : []);
        setAchievements(Array.isArray(achData.items) ? achData.items : []);
      })
      .catch(() => {
        if (active) setError("Failed to load experience & achievements.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addExperience = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/admin/experience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company,
        role,
        summary,
        isPublished: expPublished,
        isCurrent: false,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to save experience.");
      return;
    }
    setCompany("");
    setRole("");
    setSummary("");
    setSuccess("Verified experience saved.");
    await load();
  };

  const addAchievement = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/admin/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: achTitle,
        issuer: achIssuer,
        description: achDesc,
        isPublished: achPublished,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to save achievement.");
      return;
    }
    setAchTitle("");
    setAchIssuer("");
    setAchDesc("");
    setSuccess("Verified achievement saved.");
    await load();
  };

  if (loading) return <Skeleton className="h-96 w-full rounded-[14px]" />;

  return (
    <div className="space-y-6">
      <AdminDbNotice dbConnected={dbConnected} />
      <AdminFeedback error={error} success={success} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Experience Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add Verified Experience</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addExperience} className="space-y-4">
              <Input
                label="Organization / Company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
              <Input
                label="Role / Title"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
              <Textarea
                label="Verified Summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
              <label className="flex items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={expPublished}
                  onChange={(e) => setExpPublished(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Publish on `/about`
              </label>
              <Button
                type="submit"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Save Experience
              </Button>
            </form>

            <div className="mt-6 space-y-2 border-t border-border pt-4">
              {experiences.length === 0 ? (
                <EmptyState
                  title="No experience entries"
                  description="Only verified internships or roles you add here will be displayed."
                />
              ) : (
                experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-2 rounded-[10px] border border-border bg-surface-elevated/60 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {exp.role} • {exp.company}
                      </p>
                      <Badge variant={exp.isPublished ? "success" : "mono"}>
                        {exp.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        await fetch(`/api/admin/experience?id=${exp.id}`, {
                          method: "DELETE",
                        });
                        await load();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Achievement Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add Verified Achievement</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addAchievement} className="space-y-4">
              <Input
                label="Achievement Title"
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                required
              />
              <Input
                label="Issuer / Event (Optional)"
                value={achIssuer}
                onChange={(e) => setAchIssuer(e.target.value)}
              />
              <Textarea
                label="Details (Optional)"
                value={achDesc}
                onChange={(e) => setAchDesc(e.target.value)}
              />
              <label className="flex items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={achPublished}
                  onChange={(e) => setAchPublished(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Publish on `/about`
              </label>
              <Button
                type="submit"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Save Achievement
              </Button>
            </form>

            <div className="mt-6 space-y-2 border-t border-border pt-4">
              {achievements.length === 0 ? (
                <EmptyState
                  title="No achievements published"
                  description="Add verified awards, competition results, or milestones when ready."
                />
              ) : (
                achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center justify-between gap-2 rounded-[10px] border border-border bg-surface-elevated/60 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {ach.title}
                      </p>
                      <Badge variant={ach.isPublished ? "success" : "mono"}>
                        {ach.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        await fetch(`/api/admin/achievements?id=${ach.id}`, {
                          method: "DELETE",
                        });
                        await load();
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
