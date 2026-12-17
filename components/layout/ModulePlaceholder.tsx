import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface ModulePlaceholderProps {
  code: string;
  title: string;
  subtitle: string;
  phaseLabel: string;
  plannedCapabilities: string[];
  primaryAction?: { label: string; href: string };
}

export function ModulePlaceholder({
  code,
  title,
  subtitle,
  phaseLabel,
  plannedCapabilities,
  primaryAction,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Command Center
        </Link>
        <Badge variant="accent" dot>
          {phaseLabel}
        </Badge>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          {code}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">{subtitle}</p>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base">
            Scheduled Implementation Scope
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 sm:grid-cols-2">
            {plannedCapabilities.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-[10px] border border-border bg-surface-elevated/60 px-3.5 py-2.5 text-sm text-muted"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {primaryAction ? (
            <div className="mt-6 flex items-center justify-end border-t border-border pt-4">
              <Link
                href={primaryAction.href}
                className="inline-flex items-center gap-2 rounded-[10px] border border-border bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:text-accent"
              >
                {primaryAction.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
