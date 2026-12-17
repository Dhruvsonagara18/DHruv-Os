"use client";

import { useEffect, useState } from "react";
import { Boxes, Cpu, Database } from "lucide-react";
import { AlgorithmVisualizer } from "@/components/playground/AlgorithmVisualizer";
import { DataStructureLab } from "@/components/playground/DataStructureLab";
import { SqlPlayground } from "@/components/playground/SqlPlayground";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";

type PlaygroundTab = "algorithms" | "data-structures" | "sql-lab";

export function PlaygroundWorkspace() {
  const [tab, setTab] = useState<PlaygroundTab>("algorithms");

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "algorithms" || hash === "data-structures" || hash === "sql-lab") {
      // Sync initial tab with URL fragment on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTab(hash);
    }
  }, []);

  const tabs: {
    id: PlaygroundTab;
    label: string;
    icon: typeof Cpu;
  }[] = [
    { id: "algorithms", label: "Algorithm Visualizer", icon: Cpu },
    { id: "data-structures", label: "Data Structure Lab", icon: Boxes },
    { id: "sql-lab", label: "SQL Laboratory", icon: Database },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Engineering Playground Modules"
          className="flex flex-wrap gap-2"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-[10px] border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-accent bg-accent-subtle text-foreground"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>

        <Badge variant="mono">Extensible Lab Architecture</Badge>
      </div>

      {tab === "algorithms" ? <AlgorithmVisualizer /> : null}
      {tab === "data-structures" ? <DataStructureLab /> : null}
      {tab === "sql-lab" ? <SqlPlayground /> : null}
    </div>
  );
}
