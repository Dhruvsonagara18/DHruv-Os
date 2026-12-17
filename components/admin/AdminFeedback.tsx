import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function AdminDbNotice({ dbConnected }: { dbConnected: boolean }) {
  if (dbConnected) return null;

  return (
    <div className="mb-5 rounded-[12px] border border-warning/35 bg-warning-subtle/40 px-4 py-3 text-xs leading-5 text-muted">
      <p className="font-semibold text-foreground">
        PostgreSQL Connection Pending
      </p>
      <p className="mt-0.5">
        Forms validate locally and show exact field feedback, while database saves require{" "}
        <code className="font-mono text-foreground">DATABASE_URL</code> in{" "}
        <code className="font-mono text-foreground">.env.local</code> followed by{" "}
        <code className="font-mono text-foreground">npm run db:push && npm run db:seed</code>.
      </p>
    </div>
  );
}

export function AdminFeedback({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  if (!error && !success) return null;

  return (
    <div
      role={error ? "alert" : "status"}
      className={cn(
        "mb-4 flex items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-xs",
        error
          ? "border-danger/35 bg-danger-subtle/50 text-danger"
          : "border-success/35 bg-success-subtle/50 text-success"
      )}
    >
      {error ? (
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="text-foreground">{error ?? success}</span>
    </div>
  );
}
