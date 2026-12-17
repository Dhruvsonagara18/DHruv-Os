import Link from "next/link";
import { ArrowUpRight, GraduationCap, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export const metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Verified Profile
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {OWNER_IDENTITY.ownerName}
        </h1>
        <p className="text-base text-muted">
          {OWNER_IDENTITY.program} • {OWNER_IDENTITY.institution}
        </p>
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
          <CardContent className="space-y-2 text-sm text-muted">
            <p className="font-medium text-foreground">
              Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat
            </p>
            <p>B.Tech in Computer Science and Engineering</p>
            <p className="pt-2">
              <a
                href={OWNER_IDENTITY.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:text-accent-hover"
              >
                github.com/{OWNER_IDENTITY.githubHandle}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </p>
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
    </div>
  );
}
