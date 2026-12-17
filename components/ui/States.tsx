import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-lg bg-surface-elevated",
        className
      )}
    />
  );
}

interface StateCardProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: StateCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start justify-center gap-3 rounded-[14px] border border-dashed border-border bg-surface/60 p-6 sm:p-8",
        className
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-surface-elevated text-muted">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-base font-semibold text-foreground">
          {title}
        </h3>
        <p className="max-w-lg text-sm leading-6 text-muted">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  action,
  className,
}: Omit<StateCardProps, "icon">) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start justify-center gap-3 rounded-[14px] border border-danger/30 bg-danger-subtle/50 p-6",
        className
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-danger/30 bg-surface text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-base font-semibold text-foreground">
          {title}
        </h3>
        <p className="max-w-lg text-sm leading-6 text-muted">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
