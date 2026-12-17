"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  Command,
  Compass,
  CornerDownLeft,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  Moon,
  Search,
  Shield,
  Sun,
  X,
} from "lucide-react";
import { openAssistantDrawer } from "@/components/assistant/AssistantDrawer";
import { useTheme } from "@/components/layout/ThemeProvider";
import {
  OWNER_IDENTITY,
  PLAYGROUND_TRACKS,
  PRIMARY_NAV,
  SECONDARY_NAV,
  STARTER_PROJECTS,
} from "@/lib/data/system-catalog";
import { cn } from "@/lib/utils/cn";

interface PaletteCommand {
  id: string;
  label: string;
  hint: string;
  category: "Navigation" | "Projects" | "Playground" | "System";
  icon: ReactNode;
  shortcut?: string;
  keywords: string;
  run: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  const commands = useMemo<PaletteCommand[]>(() => {
    const navCommands: PaletteCommand[] = [...PRIMARY_NAV, ...SECONDARY_NAV].map(
      (item) => ({
        id: `nav-${item.id}`,
        label: `Open ${item.label}`,
        hint: item.description,
        category: "Navigation",
        icon:
          item.id === "admin" ? (
            <Shield className="h-4 w-4 text-warning" aria-hidden="true" />
          ) : (
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
          ),
        shortcut: item.shortcut,
        keywords: `${item.label} ${item.description} ${item.href}`,
        run: () => {
          close();
          router.push(item.href);
        },
      })
    );

    const projectCommands: PaletteCommand[] = STARTER_PROJECTS.map((project) => ({
      id: `proj-${project.slug}`,
      label: project.title,
      hint: `${project.tagline} (${project.statusLabel})`,
      category: "Projects",
      icon: <FolderGit2 className="h-4 w-4 text-accent" aria-hidden="true" />,
      keywords: `${project.title} ${project.stack.join(" ")} ${project.tagline}`,
      run: () => {
        close();
        router.push(`/projects/${project.slug}`);
      },
    }));

    const playgroundCommands: PaletteCommand[] = PLAYGROUND_TRACKS.map(
      (track) => ({
        id: `lab-${track.id}`,
        label: track.title,
        hint: track.description,
        category: "Playground",
        icon: (
          <FlaskConical className="h-4 w-4 text-success" aria-hidden="true" />
        ),
        keywords: `${track.title} ${track.items.join(" ")}`,
        run: () => {
          close();
          router.push(`/playground#${track.id}`);
        },
      })
    );

    const systemCommands: PaletteCommand[] = [
      {
        id: "sys-theme",
        label:
          theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
        hint: "Toggle Graphite Dark / Warm Off-White Light theme",
        category: "System",
        icon:
          theme === "dark" ? (
            <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-accent" aria-hidden="true" />
          ),
        keywords: "theme dark light appearance color mode",
        run: () => {
          toggleTheme();
          close();
        },
      },
      {
        id: "sys-search",
        label: "Focus Global Search",
        hint: "Jump directly to the topbar search input",
        category: "System",
        icon: <Search className="h-4 w-4 text-muted" aria-hidden="true" />,
        keywords: "search find filter",
        run: () => {
          close();
          window.dispatchEvent(new CustomEvent("dhruv-os:focus-search"));
        },
      },
      {
        id: "sys-assistant",
        label: "Open AI Portfolio Assistant",
        hint: "Ask verified questions about DHruv OS projects and labs",
        category: "System",
        icon: <Bot className="h-4 w-4 text-accent" aria-hidden="true" />,
        keywords: "ai assistant chat ask question",
        run: () => {
          close();
          openAssistantDrawer();
        },
      },
      {
        id: "sys-github",
        label: `Open GitHub (${OWNER_IDENTITY.githubHandle})`,
        hint: OWNER_IDENTITY.githubUrl,
        category: "System",
        icon: <ExternalLink className="h-4 w-4 text-muted" aria-hidden="true" />,
        keywords: "github source code profile repositories",
        run: () => {
          close();
          window.open(OWNER_IDENTITY.githubUrl, "_blank", "noopener,noreferrer");
        },
      },
    ];

    return [
      ...navCommands,
      ...projectCommands,
      ...playgroundCommands,
      ...systemCommands,
    ];
  }, [close, router, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    const terms = q.split(/\s+/);
    return commands.filter((cmd) => {
      const text = `${cmd.label} ${cmd.hint} ${cmd.category} ${cmd.keywords}`.toLowerCase();
      return terms.every((t) => text.includes(t));
    });
  }, [commands, query]);

  const categories = useMemo(() => {
    const order: PaletteCommand["category"][] = [
      "Navigation",
      "Projects",
      "Playground",
      "System",
    ];
    return order
      .map((category) => ({
        category,
        items: filtered.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }

    function onOpenEvent() {
      setOpen(true);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("dhruv-os:open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dhruv-os:open-command-palette", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const handlePaletteKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (filtered.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev === 0 ? filtered.length - 1 : prev - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[activeIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="DHruv OS Command Palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-[16px] border border-border-strong bg-surface shadow-os-overlay"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Command className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Type a command or jump to a module..."
                aria-label="Command palette search"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close command palette"
                className="rounded-md p-1 text-muted hover:bg-surface-elevated hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-display text-sm font-medium text-foreground">
                    No matching commands
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Try &ldquo;projects&rdquo;, &ldquo;playground&rdquo;, &ldquo;theme&rdquo;, or &ldquo;MovieBook&rdquo;.
                  </p>
                </div>
              ) : (
                categories.map((group) => (
                  <div key={group.category} className="mb-2 last:mb-0">
                    <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {group.category}
                    </p>
                    <div className="flex flex-col gap-0.5">
                      {group.items.map((cmd) => {
                        const idx = filtered.findIndex((c) => c.id === cmd.id);
                        const isSelected = idx === activeIndex;
                        return (
                          <button
                            key={cmd.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={cmd.run}
                            className={cn(
                              "flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors",
                              isSelected
                                ? "bg-accent-subtle text-foreground"
                                : "text-foreground hover:bg-surface-elevated"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated">
                                {cmd.icon}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                  {cmd.label}
                                </p>
                                <p className="truncate text-xs text-muted">
                                  {cmd.hint}
                                </p>
                              </div>
                            </div>
                            {cmd.shortcut ? (
                              <kbd className="hidden shrink-0 rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
                                {cmd.shortcut}
                              </kbd>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border bg-surface-elevated/60 px-4 py-2 font-mono text-[10px] text-muted">
              <div className="flex items-center gap-3">
                <span>↑↓ Select</span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Execute
                </span>
              </div>
              <span>Ctrl/Cmd + K</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent("dhruv-os:open-command-palette"));
}
