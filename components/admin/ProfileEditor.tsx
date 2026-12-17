"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { AdminDbNotice, AdminFeedback } from "@/components/admin/AdminFeedback";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/States";

interface ProfileFormState {
  fullName: string;
  headline: string;
  shortBio: string;
  longBio: string;
  location: string;
  availabilityStatus: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  websiteUrl: string;
  resumeUrl: string;
  avatarUrl: string;
  isPublic: boolean;
}

const DEFAULT_PROFILE: ProfileFormState = {
  fullName: "Dhruv Sonagara",
  headline: "B.Tech Computer Science and Engineering student at SVNIT Surat",
  shortBio:
    "Building full-stack web systems, relational databases, and interactive engineering tools inside DHruv OS.",
  longBio: "",
  location: "SVNIT Surat, India",
  availabilityStatus: "",
  email: "",
  githubUrl: "https://github.com/Dhruvsonagara18",
  linkedinUrl: "",
  xUrl: "",
  websiteUrl: "",
  resumeUrl: "",
  avatarUrl: "",
  isPublic: true,
};

export function ProfileEditor() {
  const [form, setForm] = useState<ProfileFormState>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((res) => res.json())
      .then((data) => {
        setDbConnected(Boolean(data.dbConnected));
        if (data.profile) {
          setForm({
            fullName: data.profile.fullName ?? DEFAULT_PROFILE.fullName,
            headline: data.profile.headline ?? DEFAULT_PROFILE.headline,
            shortBio: data.profile.shortBio ?? DEFAULT_PROFILE.shortBio,
            longBio: data.profile.longBio ?? "",
            location: data.profile.location ?? DEFAULT_PROFILE.location,
            availabilityStatus: data.profile.availabilityStatus ?? "",
            email: data.profile.email ?? "",
            githubUrl: data.profile.githubUrl ?? DEFAULT_PROFILE.githubUrl,
            linkedinUrl: data.profile.linkedinUrl ?? "",
            xUrl: data.profile.xUrl ?? "",
            websiteUrl: data.profile.websiteUrl ?? "",
            resumeUrl: data.profile.resumeUrl ?? "",
            avatarUrl: data.profile.avatarUrl ?? "",
            isPublic: Boolean(data.profile.isPublic ?? true),
          });
        }
      })
      .catch(() => setError("Unable to load profile configuration."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to update profile.");
        return;
      }
      setSuccess("Profile saved to PostgreSQL.");
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-96 w-full rounded-[14px]" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Profile &amp; Public Identity</CardTitle>
      </CardHeader>
      <CardContent>
        <AdminDbNotice dbConnected={dbConnected} />
        <AdminFeedback error={error} success={success} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>

          <Input
            label="Headline"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            required
          />

          <Textarea
            label="Short Biography"
            value={form.shortBio}
            onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
            required
          />

          <Textarea
            label="Extended Biography (Optional)"
            value={form.longBio}
            onChange={(e) => setForm({ ...form, longBio: e.target.value })}
            placeholder="Publish detailed career background only when ready..."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Public Contact Email (Optional)"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Availability Status (Optional)"
              value={form.availabilityStatus}
              onChange={(e) =>
                setForm({ ...form, availabilityStatus: e.target.value })
              }
              placeholder="e.g. Open to Summer Internships"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="GitHub URL"
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
            <Input
              label="LinkedIn URL (Optional)"
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            />
            <Input
              label="Resume PDF URL (Optional)"
              type="url"
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
            />
            <Input
              label="Avatar Image URL (Optional)"
              type="url"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              className="h-4 w-4 accent-accent"
            />
            Publish this profile on public routes (`/about`, `/`)
          </label>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              isLoading={saving}
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Save Profile
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
