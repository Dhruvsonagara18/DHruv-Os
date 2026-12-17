import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  FileText,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { getPublicProfileData } from "@/lib/db/repositories/profile";

export const metadata = {
  title: "About",
};

async function AboutContent() {
  const profile = await getPublicProfileData();

  return (
    <>
      <div className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
            Verified Profile
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {profile.availabilityStatus ? (
              <Badge variant="success" dot>
                {profile.availabilityStatus}
              </Badge>
            ) : null}
            <Badge variant="mono">
              Source:{" "}
              {profile.dataSource === "database"
                ? "PostgreSQL"
                : "Verified Baseline"}
            </Badge>
          </div>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {profile.fullName}
        </h1>
        <p className="text-base text-muted">{profile.headline}</p>
        {profile.shortBio ? (
          <p className="max-w-2xl text-sm leading-6 text-muted">
            {profile.shortBio}
          </p>
        ) : null}
        {profile.longBio ? (
          <p className="max-w-3xl text-sm leading-6 text-muted">
            {profile.longBio}
          </p>
        ) : null}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <GraduationCap className="h-5 w-5 text-accent" aria-hidden="true" />
              <Badge variant="success" dot>
                Verified
              </Badge>
            </div>
            <CardTitle className="mt-2 text-lg">Education Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted">
            {profile.education.map((edu) => (
              <div key={edu.id} className="space-y-1">
                <p className="font-medium text-foreground">{edu.institution}</p>
                <p>
                  {edu.degree}
                  {edu.department ? ` in ${edu.department}` : ""}
                  {edu.gradeText ? ` • ${edu.gradeText}` : ""}
                </p>
              </div>
            ))}
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:text-accent-hover"
              >
                GitHub Profile
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {profile.linkedinUrl ? (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent hover:text-accent-hover"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
              {profile.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-success hover:underline"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Resume
                </a>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
              <Badge variant="mono">Content Policy</Badge>
            </div>
            <CardTitle className="mt-2 text-lg">Publication Integrity</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            Additional biography, technical skills catalog, experience, certifications, and resume links remain unpublished until explicitly verified by the owner in the Private Control Room.
          </CardContent>
        </Card>
      </div>

      {profile.technologies.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Published Skills Catalog</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {profile.technologies.map((tech) => (
              <Badge key={tech.id} variant="mono">
                {tech.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {profile.experiences.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-accent" aria-hidden="true" />
              <CardTitle className="text-base">Verified Experience</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.experiences.map((exp) => (
              <div
                key={exp.id}
                className="rounded-[12px] border border-border bg-surface-elevated/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-foreground">
                    {exp.role} — {exp.company}
                  </p>
                  {exp.isCurrent ? <Badge variant="success">Current</Badge> : null}
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">{exp.summary}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {profile.achievements.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-warning" aria-hidden="true" />
              <CardTitle className="text-base">Verified Achievements</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {profile.achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-[12px] border border-border bg-surface-elevated/60 p-4"
              >
                <p className="font-display text-sm font-semibold text-foreground">
                  {ach.title}
                </p>
                {ach.issuer ? (
                  <p className="mt-0.5 font-mono text-[11px] text-accent">
                    {ach.issuer}
                  </p>
                ) : null}
                {ach.description ? (
                  <p className="mt-1.5 text-xs leading-5 text-muted">
                    {ach.description}
                  </p>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {profile.experiences.length === 0 && profile.achievements.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Extended Profile Sections Awaiting Owner Verification"
            description="Internships, achievements, detailed biography, and skills groups will populate dynamically from PostgreSQL once verified and published via the Control Room."
            action={
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong"
              >
                Go to Contact
              </Link>
            }
          />
        </div>
      ) : null}
    </>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-44 w-full" />
          </div>
        }
      >
        <AboutContent />
      </Suspense>
    </div>
  );
}
