"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Command, Menu, Shield, X } from "lucide-react";
import { openAssistantDrawer } from "@/components/assistant/AssistantDrawer";
import { DhruvLogo } from "@/components/brand/DhruvBrand";
import { openCommandPalette } from "@/components/command-palette/CommandPalette";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { ExpandableSearch } from "@/components/search/ExpandableSearch";
import { Button } from "@/components/ui/Button";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/data/system-catalog";
import { cn } from "@/lib/utils/cn";

export function TopNav() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Close mobile navigation drawer after route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isRouteActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          aria-label="DHruv OS Home"
          className="rounded-lg py-1 transition-opacity hover:opacity-90"
        >
          <DhruvLogo />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {PRIMARY_NAV.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "relative whitespace-nowrap px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                )}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="top-nav-active-line"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-2.5 -bottom-[17px] h-[2px] rounded-full bg-accent xl:inset-x-3"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ExpandableSearch />

          <Button
            variant="toolbar"
            size="sm"
            onClick={openCommandPalette}
            aria-label="Open command palette"
            className="hidden h-9 px-2.5 sm:inline-flex"
          >
            <Command className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="hidden xl:inline">Commands</span>
          </Button>

          <Button
            variant="icon"
            size="icon"
            onClick={openAssistantDrawer}
            aria-label="Open AI Portfolio Assistant"
            title="AI Portfolio Assistant"
          >
            <Bot className="h-4 w-4 text-accent" aria-hidden="true" />
          </Button>

          <ThemeToggle />

          <Link
            href="/admin"
            aria-label="Private Control Room"
            title="Private Control Room"
            className="hidden h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:text-foreground sm:inline-flex"
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Button
            variant="icon"
            size="icon"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setMobileMenuOpen(false);
            }}
            className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs lg:hidden"
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full w-full max-w-xs flex-col border-l border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <DhruvLogo compact showTag={false} />
                <Button
                  variant="icon"
                  size="icon"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="mt-5 flex flex-1 flex-col gap-1 overflow-y-auto">
                <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  OS Modules
                </p>
                {PRIMARY_NAV.map((item) => {
                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cn(
                        "flex flex-col rounded-[10px] px-3 py-2.5 transition-colors",
                        active
                          ? "bg-accent-subtle text-foreground"
                          : "text-foreground hover:bg-surface-elevated"
                      )}
                    >
                      <span className="text-sm font-medium">{item.label}</span>
                      <span className="text-xs text-muted">
                        {item.description}
                      </span>
                    </Link>
                  );
                })}

                <p className="mt-4 px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  System
                </p>
                {SECONDARY_NAV.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex flex-col rounded-[10px] px-3 py-2.5 text-foreground transition-colors hover:bg-surface-elevated"
                  >
                    <span className="text-sm font-medium">{item.label}</span>
                    <span className="text-xs text-muted">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-4 border-t border-border pt-4">
                <Button
                  variant="secondary"
                  className="w-full justify-between"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCommandPalette();
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Command className="h-4 w-4 text-accent" aria-hidden="true" />
                    Command Palette
                  </span>
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    Ctrl K
                  </kbd>
                </Button>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
