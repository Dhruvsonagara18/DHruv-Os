"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/States";

interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  department: string | null;
  location: string | null;
  gradeText: string | null;
  isCurrent: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export function EducationEditor() {
  const [items, setItems] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [gradeText, setGradeText] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/education");
      const data = await res.json();
      setDbConnected(Boolean(data.dbConnected));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError("Failed to load education records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/education")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setError("Failed to load education records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/education", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution,
          degree,
          department,
          location,
          gradeText,
          isCurrent,
          isPublished,
          sortOrder: items.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save education entry.");
        return;
      }
      setInstitution("");
      setDegree("");
      setDepartment("");
      setLocation("");
      setGradeText("");
      setIsCurrent(false);
      setSuccess("Education entry added.");
      await load();
    } catch {
      setError("Network error while adding education entry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    const res = await fetch(`/api/admin/education?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSuccess("Education entry deleted.");
      await load();
    } else {
      const data = await res.json();
      setError(data.error ?? "Unable to delete entry.");
    }
  };

  if (loading) return <Skeleton className="h-80 w-full rounded-[14px]" />;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Add Education Entry</CardTitle>
        </CardHeader>
        <CardContent>
          <AdminDbNotice dbConnected={dbConnected} />
          <AdminFeedback error={error} success={success} />

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Institution"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="SVNIT Surat"
                required
              />
              <Input
                label="Degree"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="B.Tech"
                required
              />
              <Input
                label="Department (Optional)"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Computer Science and Engineering"
              />
              <Input
                label="Location (Optional)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Surat, Gujarat, India"
              />
            </div>

            <Input
              label="Academic Grade / CGPA (Optional)"
              value={gradeText}
              onChange={(e) => setGradeText(e.target.value)}
              placeholder="Publish only if you choose to display grades publicly"
            />

            <div className="flex flex-wrap gap-6 text-sm text-foreground">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Currently Enrolled
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Published
              </label>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={saving}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Add Education
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Saved Education Records</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState
              title="No education records loaded"
              description="Once PostgreSQL is connected and seeded, your education history appears here for editing or publishing."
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
                        {item.institution}
                      </p>
                      <Badge variant={item.isPublished ? "success" : "mono"}>
                        {item.isPublished ? "Published" : "Hidden"}
                      </Badge>
                      {item.isCurrent ? (
                        <Badge variant="accent">Current</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted">
                      {item.degree}
                      {item.department ? ` • ${item.department}` : ""}
                      {item.gradeText ? ` • ${item.gradeText}` : ""}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Delete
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
