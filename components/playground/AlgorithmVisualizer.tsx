"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  ALGORITHMS,
  PLAYGROUND_GRAPH_EDGES,
  PLAYGROUND_GRAPH_NODES,
  generateAlgorithmSteps,
  type AlgorithmId,
} from "@/lib/playground/algorithms";
import { cn } from "@/lib/utils/cn";

const DEFAULT_ARRAY = [34, 12, 56, 8, 42, 19, 64, 27];

export function AlgorithmVisualizer() {
  const [selectedId, setSelectedId] = useState<AlgorithmId>("quick-sort");
  const [arrayInput, setArrayInput] = useState(DEFAULT_ARRAY.join(", "));
  const [targetInput, setTargetInput] = useState("42");
  const [startNode, setStartNode] = useState("A");
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(450);

  const meta = useMemo(
    () => ALGORITHMS.find((a) => a.id === selectedId) ?? ALGORITHMS[0],
    [selectedId]
  );

  const parsedArray = useMemo(() => {
    const nums = arrayInput
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 14);
    return nums.length >= 2 ? nums : DEFAULT_ARRAY;
  }, [arrayInput]);

  const parsedTarget = useMemo(() => {
    const n = Number(targetInput.trim());
    return Number.isFinite(n) ? n : 42;
  }, [targetInput]);

  const steps = useMemo(
    () => generateAlgorithmSteps(selectedId, parsedArray, parsedTarget, startNode),
    [selectedId, parsedArray, parsedTarget, startNode]
  );

  const safeStepIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIndex];

  useEffect(() => {
    if (!playing) return;
    if (safeStepIndex >= steps.length - 1) {
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        const next = Math.min(prev + 1, steps.length - 1);
        if (next >= steps.length - 1) {
          setPlaying(false);
        }
        return next;
      });
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [playing, safeStepIndex, speedMs, steps.length]);

  const selectAlgorithm = (id: AlgorithmId) => {
    setPlaying(false);
    setSelectedId(id);
    setStepIndex(0);
  };

  const reset = () => {
    setPlaying(false);
    setStepIndex(0);
  };

  const maxVal =
    currentStep?.kind === "array"
      ? Math.max(...currentStep.values.map((v) => Math.abs(v)), 1)
      : 1;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Algorithm Selector */}
      <Card className="lg:col-span-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Algorithms (10)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(["search", "sort", "graph"] as const).map((group) => (
            <div key={group} className="space-y-1.5 pb-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {group === "search"
                  ? "Searching"
                  : group === "sort"
                    ? "Sorting"
                    : "Graph Traversal & Shortest Path"}
              </p>
              <div className="flex flex-col gap-1">
                {ALGORITHMS.filter((a) => a.kind === group).map((algo) => (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => selectAlgorithm(algo.id)}
                    className={cn(
                      "flex items-center justify-between rounded-[10px] border px-3 py-2 text-left text-xs font-medium transition-colors",
                      selectedId === algo.id
                        ? "border-accent bg-accent-subtle text-foreground"
                        : "border-border bg-surface-elevated/40 text-muted hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    <span>{algo.name}</span>
                    <span className="font-mono text-[10px] text-muted">
                      {algo.timeAverage}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Interactive Canvas & Controls */}
      <Card className="lg:col-span-8">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-xl">{meta.name}</CardTitle>
              <p className="mt-1 text-sm text-muted">{meta.description}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="mono">Best: {meta.timeBest}</Badge>
              <Badge variant="accent">Avg: {meta.timeAverage}</Badge>
              <Badge variant="mono">Worst: {meta.timeWorst}</Badge>
              <Badge variant="success">Space: {meta.space}</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {/* Input Controls */}
          <div className="grid gap-3 rounded-[12px] border border-border bg-surface-elevated/50 p-3.5 sm:grid-cols-12">
            {meta.kind !== "graph" ? (
              <>
                <div className="sm:col-span-8">
                  <label
                    htmlFor="algo-array-input"
                    className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
                  >
                    Input Array (Comma-separated, 2–14 integers)
                  </label>
                  <input
                    id="algo-array-input"
                    type="text"
                    value={arrayInput}
                    onChange={(e) => {
                      setPlaying(false);
                      setStepIndex(0);
                      setArrayInput(e.target.value);
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                </div>
                {meta.kind === "search" ? (
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="algo-target-input"
                      className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
                    >
                      Search Target
                    </label>
                    <input
                      id="algo-target-input"
                      type="text"
                      value={targetInput}
                      onChange={(e) => {
                        setPlaying(false);
                        setStepIndex(0);
                        setTargetInput(e.target.value);
                      }}
                      className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="flex items-end sm:col-span-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-9 w-full"
                      onClick={() => {
                        const rand = Array.from({ length: 8 }, () =>
                          Math.floor(Math.random() * 85) + 5
                        );
                        setPlaying(false);
                        setStepIndex(0);
                        setArrayInput(rand.join(", "));
                      }}
                    >
                      Randomize Array
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-3 sm:col-span-12">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  Start Vertex:
                </span>
                {PLAYGROUND_GRAPH_NODES.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStepIndex(0);
                      setStartNode(n.id);
                    }}
                    className={cn(
                      "h-8 w-8 rounded-lg border font-mono text-xs font-semibold transition-colors",
                      startNode === n.id
                        ? "border-accent bg-accent-subtle text-foreground"
                        : "border-border bg-surface text-muted hover:border-border-strong"
                    )}
                  >
                    {n.id}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Visualization Stage */}
          <div className="rounded-[14px] border border-border bg-background/70 p-4 sm:p-6">
            {currentStep?.kind === "array" ? (
              <div className="flex h-56 items-end justify-center gap-2 sm:gap-3">
                {currentStep.values.map((val, idx) => {
                  const pct = Math.max(12, Math.round((Math.abs(val) / maxVal) * 100));
                  const isFound = currentStep.foundIndex === idx;
                  const isSwapped = currentStep.swappedIndices.includes(idx);
                  const isActive = currentStep.activeIndices.includes(idx);
                  const isSorted = currentStep.sortedIndices.includes(idx);

                  return (
                    <div
                      key={`${idx}-${val}`}
                      className="flex flex-1 max-w-[52px] flex-col items-center justify-end gap-1.5 h-full"
                    >
                      <span className="font-mono text-[11px] text-foreground">
                        {val}
                      </span>
                      <div
                        style={{ height: `${pct}%` }}
                        className={cn(
                          "w-full rounded-t-md border transition-all duration-150",
                          isFound
                            ? "border-success bg-success/80"
                            : isSwapped
                              ? "border-warning bg-warning/75"
                              : isActive
                                ? "border-accent bg-accent/80"
                                : isSorted
                                  ? "border-success/50 bg-success/35"
                                  : "border-border-strong bg-surface-elevated"
                        )}
                      />
                      <span className="font-mono text-[10px] text-muted">
                        {idx}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : currentStep?.kind === "graph" ? (
              <div className="space-y-4">
                <svg
                  viewBox="0 0 550 280"
                  className="mx-auto h-64 w-full max-w-xl"
                  role="img"
                  aria-label="Graph traversal visualization"
                >
                  {PLAYGROUND_GRAPH_EDGES.map((edge) => {
                    const from = PLAYGROUND_GRAPH_NODES.find(
                      (n) => n.id === edge.from
                    )!;
                    const to = PLAYGROUND_GRAPH_NODES.find(
                      (n) => n.id === edge.to
                    )!;
                    const isEdgeActive =
                      currentStep.activeEdge &&
                      ((currentStep.activeEdge[0] === edge.from &&
                        currentStep.activeEdge[1] === edge.to) ||
                        (currentStep.activeEdge[1] === edge.from &&
                          currentStep.activeEdge[0] === edge.to));
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    return (
                      <g key={`${edge.from}-${edge.to}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke={isEdgeActive ? "var(--accent)" : "var(--border-strong)"}
                          strokeWidth={isEdgeActive ? 3 : 1.75}
                        />
                        {selectedId === "dijkstra" ? (
                          <g>
                            <rect
                              x={midX - 10}
                              y={midY - 9}
                              width="20"
                              height="18"
                              rx="4"
                              fill="var(--surface)"
                              stroke="var(--border)"
                            />
                            <text
                              x={midX}
                              y={midY + 4}
                              textAnchor="middle"
                              fill="var(--muted)"
                              fontSize="11"
                              fontFamily="var(--font-mono)"
                            >
                              {edge.weight}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    );
                  })}

                  {PLAYGROUND_GRAPH_NODES.map((node) => {
                    const isCurrent = currentStep.currentNode === node.id;
                    const isVisited = currentStep.visitedNodes.includes(node.id);
                    const isFrontier = currentStep.frontierNodes.includes(node.id);
                    const distVal = currentStep.distances?.[node.id];

                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={22}
                          fill={
                            isCurrent
                              ? "var(--accent)"
                              : isVisited
                                ? "var(--success-subtle)"
                                : isFrontier
                                  ? "var(--accent-subtle)"
                                  : "var(--surface-elevated)"
                          }
                          stroke={
                            isCurrent
                              ? "var(--accent)"
                              : isVisited
                                ? "var(--success)"
                                : "var(--border-strong)"
                          }
                          strokeWidth={2}
                        />
                        <text
                          x={node.x}
                          y={node.y + 4}
                          textAnchor="middle"
                          fill={isCurrent ? "#0B0D10" : "var(--foreground)"}
                          fontSize="13"
                          fontWeight="600"
                          fontFamily="var(--font-mono)"
                        >
                          {node.id}
                        </text>
                        {distVal !== undefined ? (
                          <text
                            x={node.x}
                            y={node.y + 38}
                            textAnchor="middle"
                            fill="var(--muted)"
                            fontSize="11"
                            fontFamily="var(--font-mono)"
                          >
                            d={distVal === Infinity ? "∞" : distVal}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : null}
          </div>

          {/* Step Explanation */}
          <div className="rounded-[12px] border border-border bg-surface-elevated/60 px-4 py-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
              <span>Current Step Explanation</span>
              <span>
                Step {safeStepIndex + 1} / {steps.length}
              </span>
            </div>
            <p className="mt-1 text-sm text-foreground">
              {currentStep?.explanation}
            </p>
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={playing ? "secondary" : "primary"}
                size="sm"
                onClick={() => {
                  if (safeStepIndex >= steps.length - 1) {
                    setStepIndex(0);
                    setPlaying(true);
                  } else {
                    setPlaying((p) => !p);
                  }
                }}
                leftIcon={
                  playing ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
              >
                {playing
                  ? "Pause"
                  : safeStepIndex > 0 && safeStepIndex < steps.length - 1
                    ? "Resume"
                    : "Start"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={safeStepIndex === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                leftIcon={<SkipBack className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Back
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={safeStepIndex >= steps.length - 1}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex((i) => Math.min(steps.length - 1, i + 1));
                }}
                leftIcon={<SkipForward className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Step
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={reset}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="algo-speed-range"
                className="font-mono text-[11px] text-muted"
              >
                Speed ({speedMs}ms)
              </label>
              <input
                id="algo-speed-range"
                type="range"
                min={100}
                max={1000}
                step={50}
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                className="w-28 accent-accent"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
