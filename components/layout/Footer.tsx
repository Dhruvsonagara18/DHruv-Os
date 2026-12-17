import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DhruvMonogram } from "@/components/brand/DhruvBrand";
import {
  OWNER_IDENTITY,
  PRIMARY_NAV,
  SECONDARY_NAV,
} from "@/lib/data/system-catalog";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <DhruvMonogram size={28} />
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-foreground">
              {OWNER_IDENTITY.brandName} • {OWNER_IDENTITY.ownerName}
            </p>
            <p className="text-xs text-muted">
              {OWNER_IDENTITY.program} — {OWNER_IDENTITY.institution}
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"
        >
          {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={OWNER_IDENTITY.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-accent"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[11px] text-muted">
          <kbd className="whitespace-nowrap rounded border border-border bg-surface-elevated px-1.5 py-0.5 text-foreground">
            Ctrl K
          </kbd>
          <span>Command Palette</span>
        </div>
      </div>
    </footer>
  );
}
