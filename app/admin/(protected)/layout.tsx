import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Skeleton } from "@/components/ui/States";
import { getAdminSession } from "@/lib/auth/session";
import { checkDatabaseHealth } from "@/lib/db/prisma";

async function ProtectedAdminWrapper({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const db = await checkDatabaseHealth();

  return (
    <AdminShell
      adminName={session.name}
      adminEmail={session.email}
      dbConnected={db.connected}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-16 w-full rounded-[14px]" />
          <Skeleton className="h-80 w-full rounded-[14px]" />
        </div>
      }
    >
      <ProtectedAdminWrapper>{children}</ProtectedAdminWrapper>
    </Suspense>
  );
}
