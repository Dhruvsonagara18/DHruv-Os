"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Cpu,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Settings,
  User,
} from "lucide-react";
import { DhruvMonogram } from "@/components/brand/DhruvBrand";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/profile", label: "Profile & Resume", icon: User },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/projects", label: "Projects & Arch", icon: FolderGit2 },
  { href: "/admin/skills", label: "Skills Catalog", icon: Cpu },
  { href: "/admin/experience", label: "Experience & Awards", icon: Award },
  { href: "/admin/journal", label: "Journal", icon: BookOpen },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
] as const;

export function AdminShell({
  adminName,
  adminEmail,
  dbConnected,
  children,
}: {
  adminName: string;
  adminEmail: string;
  dbConnected: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Control Room Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-border-strong bg-surface px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <DhruvMonogram size={28} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-semibold text-foreground sm:text-base">
                Private Control Room
              </span>
              <Badge variant={dbConnected ? "success" : "warning"} dot>
                {dbConnected ? "PostgreSQL Live" : "DB Setup Pending"}
              </Badge>
            </div>
            <p className="font-mono text-[11px] text-muted">
              {adminName} ({adminEmail})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="rounded-[10px] border border-border bg-surface-elevated px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            View Public Site
          </Link>
          <LogoutButton />
        </div>
      </div>

      {/* Horizontal Nav (Mobile / Tablet) + Sidebar (Desktop) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Control Room Navigation"
            className="flex gap-1.5 overflow-x-auto rounded-[14px] border border-border bg-surface p-2 lg:flex-col"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                "exact" in item && item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-medium transition-colors sm:text-sm",
                    active
                      ? "bg-accent-subtle text-foreground"
                      : "text-muted hover:bg-surface-elevated hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-accent" : "text-muted"
                    )}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
