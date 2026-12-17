import { ArrowUpRight, GitBranch, MapPin, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { OWNER_IDENTITY } from "@/lib/data/system-catalog";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Direct Communication
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Contact {OWNER_IDENTITY.ownerName}
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Validated server intake for engineering discussions, project feedback, or collaboration inquiries.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Verified Identity</CardTitle>
                <Badge variant="success" dot>
                  Public
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted">
              <p className="font-display text-base font-semibold text-foreground">
                {OWNER_IDENTITY.ownerName}
              </p>
              <p>{OWNER_IDENTITY.program}</p>
              <p className="inline-flex items-center gap-2 text-xs">
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                {OWNER_IDENTITY.institution}
              </p>
              <div className="border-t border-border pt-3">
                <a
                  href={OWNER_IDENTITY.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs text-foreground transition-colors hover:text-accent"
                >
                  <GitBranch className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  github.com/{OWNER_IDENTITY.githubHandle}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle className="text-base">Phase 3 Persistence Note</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-xs leading-6 text-muted">
              Contact submissions are currently validated server-side with spam and rate-limit guards. Once PostgreSQL is connected in Phase 3, messages will persist directly into the Control Room inbox.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
