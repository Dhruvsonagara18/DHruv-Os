"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Layers, RotateCcw } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import type {
  ArchEdgeData,
  ArchLayer,
  ArchNodeData,
} from "@/lib/data/projects-data";
import { cn } from "@/lib/utils/cn";

type CustomNodePayload = {
  label: string;
  layer: ArchLayer;
  techStack: string[];
  dimmed: boolean;
  selected: boolean;
};

const LAYER_BADGE: Record<ArchLayer, BadgeVariant> = {
  CLIENT: "accent",
  API: "mono",
  SERVICE: "warning",
  DATABASE: "success",
  EXTERNAL: "default",
};

function ArchitectureNodeCard({ data }: NodeProps<Node<CustomNodePayload>>) {
  return (
    <div
      className={cn(
        "min-w-[200px] max-w-[230px] rounded-[12px] border bg-surface px-3.5 py-2.5 shadow-sm transition-all",
        data.selected
          ? "border-accent ring-2 ring-accent/25"
          : "border-border-strong hover:border-accent/60",
        data.dimmed && "opacity-35"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-accent"
      />
      <div className="flex items-center justify-between gap-2">
        <Badge variant={LAYER_BADGE[data.layer]}>{data.layer}</Badge>
      </div>
      <p className="mt-2 font-display text-sm font-semibold text-foreground">
        {data.label}
      </p>
      <p className="mt-1 truncate font-mono text-[10px] text-muted">
        {data.techStack.slice(0, 3).join(" • ")}
      </p>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-surface !bg-success"
      />
    </div>
  );
}

const NODE_TYPES = { architecture: ArchitectureNodeCard };

interface ArchitectureCanvasProps {
  nodesData: ArchNodeData[];
  edgesData: ArchEdgeData[];
}

export function ArchitectureCanvas({
  nodesData,
  edgesData,
}: ArchitectureCanvasProps) {
  const { theme } = useTheme();
  const [selectedLayer, setSelectedLayer] = useState<ArchLayer | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string>(
    nodesData[0]?.id ?? ""
  );
  const [instanceKey, setInstanceKey] = useState(0);

  const availableLayers = useMemo(() => {
    const set = new Set(nodesData.map((n) => n.layer));
    return ["ALL", ...Array.from(set)] as const;
  }, [nodesData]);

  const rfNodes = useMemo<Node<CustomNodePayload>[]>(
    () =>
      nodesData.map((node) => ({
        id: node.id,
        type: "architecture",
        position: { x: node.x, y: node.y },
        data: {
          label: node.label,
          layer: node.layer,
          techStack: node.techStack,
          dimmed: selectedLayer !== "ALL" && node.layer !== selectedLayer,
          selected: node.id === selectedId,
        },
      })),
    [nodesData, selectedId, selectedLayer]
  );

  const rfEdges = useMemo<Edge[]>(
    () =>
      edgesData.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: Boolean(edge.animated),
        style: {
          stroke: "var(--accent)",
          strokeWidth: 1.75,
        },
        labelStyle: {
          fill: "var(--muted)",
          fontSize: 10,
          fontFamily: "var(--font-mono)",
        },
        labelBgStyle: {
          fill: "var(--surface)",
          fillOpacity: 0.9,
        },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 4,
      })),
    [edgesData]
  );

  const selectedNode = useMemo(
    () => nodesData.find((n) => n.id === selectedId) ?? nodesData[0],
    [nodesData, selectedId]
  );

  const connectedEdges = useMemo(() => {
    if (!selectedNode) return [];
    return edgesData.filter(
      (e) => e.source === selectedNode.id || e.target === selectedNode.id
    );
  }, [edgesData, selectedNode]);

  return (
    <div className="overflow-hidden rounded-[16px] border border-border-strong bg-surface">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-elevated/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Layers:
          </span>
          {availableLayers.map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => setSelectedLayer(layer)}
              className={cn(
                "rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                selectedLayer === layer
                  ? "border-accent bg-accent-subtle text-foreground"
                  : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
              )}
            >
              {layer}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedLayer("ALL");
            setSelectedId(nodesData[0]?.id ?? "");
            setInstanceKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-border-strong hover:text-foreground"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset Diagram
        </button>
      </div>

      {/* Canvas + Inspector */}
      <div className="grid lg:grid-cols-12">
        <div className="h-[360px] border-b border-border bg-background/60 lg:col-span-8 lg:h-[420px] lg:border-b-0 lg:border-r">
          <ReactFlow
            key={instanceKey}
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.28, includeHiddenNodes: true }}
            minZoom={0.45}
            maxZoom={1.4}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              gap={24}
              size={1}
              color={theme === "light" ? "#D5CFC4" : "#29313D"}
            />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>

        {/* Selected Node Inspector */}
        <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-4">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Node Inspector
                </span>
                <Badge variant={LAYER_BADGE[selectedNode.layer]}>
                  {selectedNode.layer}
                </Badge>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {selectedNode.label}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  {selectedNode.summary}
                </p>
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Technologies
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.techStack.map((tech) => (
                    <Badge key={tech} variant="mono">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              {connectedEdges.length > 0 ? (
                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Data Flow Connections
                  </p>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {connectedEdges.map((edge) => {
                      const peerId =
                        edge.source === selectedNode.id
                          ? edge.target
                          : edge.source;
                      const peerLabel =
                        nodesData.find((n) => n.id === peerId)?.label ?? peerId;
                      const direction =
                        edge.source === selectedNode.id ? "→" : "←";
                      return (
                        <li
                          key={edge.id}
                          className="rounded-md border border-border bg-surface-elevated/60 px-2.5 py-1.5 font-mono text-[11px]"
                        >
                          <span className="text-accent">{direction}</span>{" "}
                          <span className="text-foreground">{peerLabel}</span>{" "}
                          <span className="text-muted">({edge.label})</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="border-t border-border pt-3 font-mono text-[10px] text-muted">
            Click any node in the architecture graph to inspect its responsibilities.
          </p>
        </div>
      </div>
    </div>
  );
}
