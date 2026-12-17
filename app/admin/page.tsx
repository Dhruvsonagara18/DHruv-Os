import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { getAdminSession } from "@/lib/auth/session";
import { checkDatabaseHealth } from "@/lib/db/prisma";

export const metadata = {
  title: "Private Control Room",
};

async function AdminDashboardContent() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const db = await checkDatabaseHealth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
            Module 07 • Private Control Room
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
            Welcome, {session.name}
          </h1>
          <p className="text-sm text-muted">
            Signed in as <span className="font-mono text-foreground">{session.email}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={db.connected ? "success" : "warning"} dot>
            {db.connected ? "PostgreSQL Connected" : "PostgreSQL Offline"}
          </Badge>
          <LogoutButton />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
              <CardTitle className="text-base">Security Verification</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            Session verified server-side via signed HS256 HTTP-only cookie and Next.js 16 <code className="font-mono text-foreground">proxy.ts</code> route protection.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Phase 4 CMS Editors Next</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted">
            Profile, Education, Projects, Skills, Experience, Journal, Contact Inbox, and Site Settings CRUD workspaces will be mounted here in Phase 4.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-48 w-full" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
