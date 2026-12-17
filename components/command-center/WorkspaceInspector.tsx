"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  Cpu,
  Terminal,
  Workflow,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Badge } from "@/components/ui/Badge";
import { OWNER_IDENTITY, PRIMARY_NAV } from "@/lib/data/system-catalog";
import { cn } from "@/lib/utils/cn";

type InspectorTab = "console" | "modules" | "manifest";

interface ConsoleEntry {
  id: number;
  command: string;
  output: string;
}

const INITIAL_HISTORY: ConsoleEntry[] = [
  {
    id: 1,
    command: "whoami",
    output: `${OWNER_IDENTITY.ownerName} — ${OWNER_IDENTITY.program}, ${OWNER_IDENTITY.institution}`,
  },
  {
    id: 2,
    command: "help",
    output:
      "Commands: whoami | open <projects|playground|intelligence|journal|about|contact> | theme <dark|light> | clear",
  },
];

const QUICK_COMMANDS = [
  "whoami",
  "open projects",
  "open playground",
  "theme light",
  "theme dark",
] as const;

export function WorkspaceInspector() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<InspectorTab>("console");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<ConsoleEntry[]>(INITIAL_HISTORY);

  const executeCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    const lower = cmd.toLowerCase();
    let output = "";

    if (lower === "clear") {
      setHistory([]);
      return;
    }

    if (lower === "whoami") {
      output = `${OWNER_IDENTITY.ownerName} | ${OWNER_IDENTITY.program} | ${OWNER_IDENTITY.institution}`;
    } else if (lower === "help") {
      output =
        "Valid commands: whoami, open <projects|playground|intelligence|journal|about|contact|admin>, theme <dark|light>, clear";
    } else if (lower === "theme dark" || lower === "theme light") {
      const nextTheme = lower === "theme light" ? "light" : "dark";
      setTheme(nextTheme);
      output = `Theme updated to ${nextTheme}.`;
    } else if (lower.startsWith("open ")) {
      const target = lower.replace("open ", "").trim();
      const routeMap: Record<string, string> = {
        home: "/",
        projects: "/projects",
        playground: "/playground",
        intelligence: "/intelligence",
        journal: "/journal",
        about: "/about",
        contact: "/contact",
        admin: "/admin",
      };
      const destination = routeMap[target];
      if (destination) {
        output = `Navigating to ${destination}...`;
        router.push(destination);
      } else {
        output = `Unknown module "${target}". Try: projects, playground, intelligence, journal, about, contact.`;
      }
    } else {
      output = `Unrecognized command "${cmd}". Type "help" for real supported commands.`;
    }

    setHistory((prev) => [
      ...prev.slice(-5),
      { id: Date.now(), command: cmd, output },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput("");
  };

  const tabs: { id: InspectorTab; label: string; icon: typeof Terminal }[] = [
    { id: "console", label: "Console", icon: Terminal },
    { id: "modules", label: "Modules", icon: Workflow },
    { id: "manifest", label: "Manifest", icon: Cpu },
  ];

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-border-strong bg-surface shadow-sm">
      {/* Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-elevated/70 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            os-workspace
          </span>
        </div>

        <div role="tablist" aria-label="Workspace Inspector" className="flex flex-wrap gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] transition-colors sm:px-2.5",
                  selected
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="workspace-tab-pill"
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-md border border-border-strong bg-surface"
                  />
                ) : null}
                <Icon className="relative z-10 h-3 w-3 text-accent" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[300px] p-4">
        {activeTab === "console" ? (
          <div className="flex h-full flex-col justify-between gap-3">
            <div className="space-y-2.5 font-mono text-xs">
              {history.length === 0 ? (
                <p className="text-muted">
                  Console cleared. Type <span className="text-foreground">help</span> to list active commands.
                </p>
              ) : (
                history.map((entry) => (
                  <div key={entry.id} className="space-y-0.5">
                    <div className="flex items-center gap-2 text-foreground">
                      <span className="text-accent">$</span>
                      <span>{entry.command}</span>
                    </div>
                    <p className="pl-4 leading-5 text-muted">{entry.output}</p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5 border-t border-border pt-3">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => executeCommand(cmd)}
                    className="rounded border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-[10px] border border-border bg-background/70 px-3 py-2 focus-within:border-accent"
              >
                <span className="font-mono text-xs text-accent">$</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a real command (e.g. open projects)..."
                  aria-label="OS command input"
                  className="w-full bg-transparent font-mono text-xs text-foreground placeholder:text-muted/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded bg-surface-elevated px-2 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:bg-accent hover:text-[#0B0D10]"
                >
                  Run
                </button>
              </form>
            </div>
          </div>
        ) : null}

        {activeTab === "modules" ? (
          <div className="grid gap-2">
            {PRIMARY_NAV.filter((item) => item.href !== "/").map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex items-center justify-between rounded-[10px] border border-border bg-surface-elevated/50 px-3 py-2.5 transition-colors hover:border-border-strong hover:bg-surface-elevated"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {item.label}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {item.description}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        ) : null}

        {activeTab === "manifest" ? (
          <dl className="divide-y divide-border font-mono text-xs">
            {[
              ["Owner", OWNER_IDENTITY.ownerName],
              ["Education", OWNER_IDENTITY.program],
              ["Institution", OWNER_IDENTITY.institution],
              ["Repository", OWNER_IDENTITY.repoName],
              ["Data Policy", "Verified records only (no fabricated metrics)"],
              ["Active Stage", "Phase 1 — Visual Foundation"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="text-right text-foreground">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between pt-3">
              <span className="text-muted">Content Integrity</span>
              <Badge variant="success" dot>
                Verified Baseline
              </Badge>
            </div>
          </dl>
        ) : null}
      </div>
    </div>
  );
}
