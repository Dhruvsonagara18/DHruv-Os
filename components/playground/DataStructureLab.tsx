"use client";

import { useState } from "react";
import { Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

type DsKind =
  | "array"
  | "linked-list"
  | "stack"
  | "queue"
  | "hash-map"
  | "bst"
  | "heap"
  | "graph";

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

const DS_META: Record<
  DsKind,
  { name: string; invariant: string; complexity: string }
> = {
  array: {
    name: "Dynamic Array",
    invariant: "Contiguous indexed slots with O(1) random access.",
    complexity: "Access O(1) • Insert/Delete O(n)",
  },
  "linked-list": {
    name: "Singly Linked List",
    invariant: "Heap nodes linked via next pointers (no contiguous reallocation).",
    complexity: "Prepend O(1) • Search O(n)",
  },
  stack: {
    name: "Stack (LIFO)",
    invariant: "Last-In, First-Out pointer at the top of the stack.",
    complexity: "Push / Pop / Peek O(1)",
  },
  queue: {
    name: "Queue (FIFO)",
    invariant: "First-In, First-Out: enqueue at rear, dequeue from front.",
    complexity: "Enqueue / Dequeue O(1)",
  },
  "hash-map": {
    name: "Hash Map (Chaining)",
    invariant: "Key hashed modulo 5 buckets; collisions chain inside the bucket.",
    complexity: "Avg Lookup / Insert O(1)",
  },
  bst: {
    name: "Binary Search Tree",
    invariant: "Left subtree < node < right subtree.",
    complexity: "Avg O(log n) • Skewed O(n)",
  },
  heap: {
    name: "Min-Heap",
    invariant: "Complete binary tree where parent <= children (stored in array).",
    complexity: "Peek O(1) • Insert / Extract O(log n)",
  },
  graph: {
    name: "Undirected Graph",
    invariant: "Vertices connected by edges represented via adjacency list.",
    complexity: "Space O(V + E)",
  },
};

function insertBst(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  if (val > root.val) return { ...root, right: insertBst(root.right, val) };
  return root;
}

function inorderBst(node: BstNode | null, out: number[] = []): number[] {
  if (!node) return out;
  inorderBst(node.left, out);
  out.push(node.val);
  inorderBst(node.right, out);
  return out;
}

function heapBubbleUp(arr: number[]) {
  let i = arr.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (arr[p] <= arr[i]) break;
    [arr[p], arr[i]] = [arr[i], arr[p]];
    i = p;
  }
}

function heapExtractMin(arr: number[]): { min: number | undefined; next: number[] } {
  if (arr.length === 0) return { min: undefined, next: [] };
  const next = [...arr];
  const min = next[0];
  const last = next.pop()!;
  if (next.length > 0) {
    next[0] = last;
    let i = 0;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < next.length && next[l] < next[smallest]) smallest = l;
      if (r < next.length && next[r] < next[smallest]) smallest = r;
      if (smallest === i) break;
      [next[i], next[smallest]] = [next[smallest], next[i]];
      i = smallest;
    }
  }
  return { min, next };
}

function simpleHash(key: string): number {
  let sum = 0;
  for (let i = 0; i < key.length; i += 1) sum += key.charCodeAt(i);
  return sum % 5;
}

export function DataStructureLab() {
  const [active, setActive] = useState<DsKind>("array");
  const [numInput, setNumInput] = useState("25");
  const [keyInput, setKeyInput] = useState("svnit");
  const [valInput, setValInput] = useState("2025");
  const [edgeTarget, setEdgeTarget] = useState("D");
  const [log, setLog] = useState(
    "Select an operation to mutate the structure and observe invariant changes."
  );

  const [arrayItems, setArrayItems] = useState<number[]>([10, 20, 30, 40]);
  const [linkedItems, setLinkedItems] = useState<number[]>([12, 24, 36]);
  const [stackItems, setStackItems] = useState<number[]>([5, 14, 29]);
  const [queueItems, setQueueItems] = useState<number[]>([101, 102, 103]);
  const [hashBuckets, setHashBuckets] = useState<
    { key: string; value: string }[][]
  >([
    [],
    [{ key: "node", value: "v24" }],
    [{ key: "db", value: "postgres" }],
    [],
    [{ key: "os", value: "dhruv" }],
  ]);
  const [bstRoot, setBstRoot] = useState<BstNode | null>(() => {
    let r = insertBst(null, 50);
    r = insertBst(r, 30);
    r = insertBst(r, 70);
    r = insertBst(r, 20);
    r = insertBst(r, 40);
    return r;
  });
  const [heapItems, setHeapItems] = useState<number[]>([10, 18, 24, 35, 42]);
  const [graphAdj, setGraphAdj] = useState<Record<string, string[]>>({
    A: ["B", "C"],
    B: ["A", "D"],
    C: ["A"],
    D: ["B"],
  });

  const n = Number(numInput);
  const validNum = Number.isFinite(n) ? Math.trunc(n) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Selector */}
      <Card className="lg:col-span-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Data Structures (8)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {(Object.keys(DS_META) as DsKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => {
                setActive(kind);
                setLog(`Switched to ${DS_META[kind].name}.`);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-[10px] border px-3 py-2 text-left text-xs font-medium transition-colors",
                active === kind
                  ? "border-accent bg-accent-subtle text-foreground"
                  : "border-border bg-surface-elevated/40 text-muted hover:border-border-strong hover:text-foreground"
              )}
            >
              <span>{DS_META[kind].name}</span>
              <span className="font-mono text-[10px] text-muted">Lab</span>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Lab Workspace */}
      <Card className="lg:col-span-8">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="text-xl">{DS_META[active].name}</CardTitle>
              <p className="mt-1 text-sm text-muted">
                {DS_META[active].invariant}
              </p>
            </div>
            <Badge variant="mono">{DS_META[active].complexity}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {/* Controls per structure */}
          <div className="flex flex-wrap items-end gap-2 rounded-[12px] border border-border bg-surface-elevated/50 p-3.5">
            {active === "hash-map" ? (
              <>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                    Key
                  </label>
                  <input
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    className="h-9 w-28 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                    Value
                  </label>
                  <input
                    type="text"
                    value={valInput}
                    onChange={(e) => setValInput(e.target.value)}
                    className="h-9 w-28 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-foreground"
                  />
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    const cleanKey = keyInput.trim();
                    if (!cleanKey) return;
                    const idx = simpleHash(cleanKey);
                    setHashBuckets((prev) =>
                      prev.map((bucket, bIdx) => {
                        if (bIdx !== idx) return bucket;
                        const filtered = bucket.filter((e) => e.key !== cleanKey);
                        return [...filtered, { key: cleanKey, value: valInput }];
                      })
                    );
                    setLog(
                      `put("${cleanKey}", "${valInput}") -> hash("${cleanKey}") % 5 = bucket[${idx}].`
                    );
                  }}
                >
                  Put
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Search className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const cleanKey = keyInput.trim();
                    const idx = simpleHash(cleanKey);
                    const hit = hashBuckets[idx]?.find((e) => e.key === cleanKey);
                    setLog(
                      hit
                        ? `get("${cleanKey}") -> bucket[${idx}] found value "${hit.value}".`
                        : `get("${cleanKey}") -> bucket[${idx}] key not found.`
                    );
                  }}
                >
                  Lookup
                </Button>
              </>
            ) : active === "graph" ? (
              <>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                    Vertex A
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                    className="h-9 w-20 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                    Vertex B
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={edgeTarget}
                    onChange={(e) => setEdgeTarget(e.target.value.toUpperCase())}
                    className="h-9 w-20 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-foreground"
                  />
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    const u = keyInput.trim().slice(0, 2);
                    const v = edgeTarget.trim().slice(0, 2);
                    if (!u || !v || u === v) return;
                    setGraphAdj((prev) => ({
                      ...prev,
                      [u]: Array.from(new Set([...(prev[u] ?? []), v])),
                      [v]: Array.from(new Set([...(prev[v] ?? []), u])),
                    }));
                    setLog(`Added undirected edge (${u} — ${v}).`);
                  }}
                >
                  Add Edge
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setGraphAdj({
                      A: ["B", "C"],
                      B: ["A", "D"],
                      C: ["A"],
                      D: ["B"],
                    });
                    setLog("Reset graph to initial 4-vertex topology.");
                  }}
                >
                  Reset
                </Button>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                    Integer Value
                  </label>
                  <input
                    type="number"
                    value={numInput}
                    onChange={(e) => setNumInput(e.target.value)}
                    className="h-9 w-28 rounded-lg border border-border bg-surface px-2.5 font-mono text-xs text-foreground"
                  />
                </div>

                {active === "array" ? (
                  <>
                    <Button
                      size="sm"
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setArrayItems((prev) => [...prev, validNum]);
                        setLog(`Appended ${validNum} at index ${arrayItems.length}.`);
                      }}
                    >
                      Push
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (arrayItems.length === 0) return;
                        const removed = arrayItems[arrayItems.length - 1];
                        setArrayItems((prev) => prev.slice(0, -1));
                        setLog(`Popped ${removed} from tail.`);
                      }}
                    >
                      Pop Tail
                    </Button>
                  </>
                ) : null}

                {active === "linked-list" ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setLinkedItems((prev) => [validNum, ...prev]);
                        setLog(`Prepended node(${validNum}) -> updated HEAD pointer in O(1).`);
                      }}
                    >
                      Prepend Head
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setLinkedItems((prev) => [...prev, validNum]);
                        setLog(`Appended node(${validNum}) to tail.`);
                      }}
                    >
                      Append Tail
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setLinkedItems((prev) => prev.slice(1));
                        setLog("Removed HEAD node and advanced HEAD = HEAD.next.");
                      }}
                    >
                      Remove Head
                    </Button>
                  </>
                ) : null}

                {active === "stack" ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setStackItems((prev) => [...prev, validNum]);
                        setLog(`push(${validNum}) onto TOP of stack.`);
                      }}
                    >
                      Push
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (stackItems.length === 0) return;
                        const top = stackItems[stackItems.length - 1];
                        setStackItems((prev) => prev.slice(0, -1));
                        setLog(`pop() returned ${top}.`);
                      }}
                    >
                      Pop
                    </Button>
                  </>
                ) : null}

                {active === "queue" ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setQueueItems((prev) => [...prev, validNum]);
                        setLog(`enqueue(${validNum}) at REAR of queue.`);
                      }}
                    >
                      Enqueue
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (queueItems.length === 0) return;
                        const front = queueItems[0];
                        setQueueItems((prev) => prev.slice(1));
                        setLog(`dequeue() removed ${front} from FRONT.`);
                      }}
                    >
                      Dequeue
                    </Button>
                  </>
                ) : null}

                {active === "bst" ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setBstRoot((prev) => insertBst(prev, validNum));
                        setLog(`Inserted ${validNum} maintaining BST invariant.`);
                      }}
                    >
                      Insert Node
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                      onClick={() => {
                        let r = insertBst(null, 50);
                        r = insertBst(r, 30);
                        r = insertBst(r, 70);
                        setBstRoot(r);
                        setLog("Reset BST to [30, 50, 70].");
                      }}
                    >
                      Reset
                    </Button>
                  </>
                ) : null}

                {active === "heap" ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setHeapItems((prev) => {
                          const next = [...prev, validNum];
                          heapBubbleUp(next);
                          return next;
                        });
                        setLog(`Inserted ${validNum} and bubbled up to preserve Min-Heap.`);
                      }}
                    >
                      Insert
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => {
                        const { min, next } = heapExtractMin(heapItems);
                        setHeapItems(next);
                        setLog(
                          min !== undefined
                            ? `Extracted min=${min} and sifted down replacement root.`
                            : "Heap is empty."
                        );
                      }}
                    >
                      Extract Min
                    </Button>
                  </>
                ) : null}
              </>
            )}
          </div>

          {/* Structure Visualization */}
          <div className="min-h-[180px] rounded-[14px] border border-border bg-background/70 p-5">
            {active === "array" ? (
              <div className="flex flex-wrap gap-2">
                {arrayItems.map((val, idx) => (
                  <div
                    key={`${idx}-${val}`}
                    className="flex flex-col items-center rounded-[10px] border border-border-strong bg-surface px-3.5 py-2"
                  >
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {val}
                    </span>
                    <span className="font-mono text-[10px] text-accent">
                      [{idx}]
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {active === "linked-list" ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">HEAD</Badge>
                {linkedItems.map((val, idx) => (
                  <div key={`${idx}-${val}`} className="flex items-center gap-2">
                    <div className="flex overflow-hidden rounded-lg border border-border-strong bg-surface font-mono text-xs">
                      <span className="px-3 py-2 font-semibold text-foreground">
                        {val}
                      </span>
                      <span className="border-l border-border bg-surface-elevated px-2 py-2 text-muted">
                        next
                      </span>
                    </div>
                    <span className="font-mono text-xs text-accent">→</span>
                  </div>
                ))}
                <Badge variant="mono">NULL</Badge>
              </div>
            ) : null}

            {active === "stack" ? (
              <div className="flex flex-col-reverse items-center gap-1.5">
                {stackItems.map((val, idx) => {
                  const isTop = idx === stackItems.length - 1;
                  return (
                    <div
                      key={`${idx}-${val}`}
                      className={cn(
                        "flex w-44 items-center justify-between rounded-lg border px-4 py-2 font-mono text-xs",
                        isTop
                          ? "border-accent bg-accent-subtle text-foreground"
                          : "border-border bg-surface text-muted"
                      )}
                    >
                      <span>{val}</span>
                      {isTop ? (
                        <span className="text-[10px] uppercase text-accent">
                          TOP
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {active === "queue" ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">FRONT</Badge>
                {queueItems.map((val, idx) => (
                  <div
                    key={`${idx}-${val}`}
                    className="rounded-lg border border-border-strong bg-surface px-3.5 py-2 font-mono text-xs font-semibold text-foreground"
                  >
                    {val}
                  </div>
                ))}
                <Badge variant="accent">REAR</Badge>
              </div>
            ) : null}

            {active === "hash-map" ? (
              <div className="space-y-2">
                {hashBuckets.map((bucket, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs"
                  >
                    <span className="w-20 text-accent">bucket[{idx}]</span>
                    {bucket.length === 0 ? (
                      <span className="text-muted">empty</span>
                    ) : (
                      bucket.map((entry) => (
                        <span
                          key={entry.key}
                          className="rounded border border-border-strong bg-surface-elevated px-2 py-0.5 text-foreground"
                        >
                          {entry.key}: {entry.value}
                        </span>
                      ))
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            {active === "bst" ? (
              <div className="space-y-4">
                <BstTreeSvg root={bstRoot} />
                <p className="font-mono text-xs text-muted">
                  In-order traversal (always sorted):{" "}
                  <span className="text-foreground">
                    [{inorderBst(bstRoot).join(", ")}]
                  </span>
                </p>
              </div>
            ) : null}

            {active === "heap" ? (
              <div className="space-y-3">
                <p className="font-mono text-xs text-muted">
                  Root minimum:{" "}
                  <span className="text-success font-semibold">
                    {heapItems[0] ?? "empty"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {heapItems.map((val, idx) => (
                    <div
                      key={`${idx}-${val}`}
                      className={cn(
                        "flex flex-col items-center rounded-[10px] border px-3.5 py-2 font-mono text-xs",
                        idx === 0
                          ? "border-success bg-success-subtle text-foreground"
                          : "border-border-strong bg-surface text-foreground"
                      )}
                    >
                      <span className="font-semibold">{val}</span>
                      <span className="text-[10px] text-muted">idx {idx}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {active === "graph" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(graphAdj).map(([vertex, neighbors]) => (
                  <div
                    key={vertex}
                    className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-2 font-mono text-xs"
                  >
                    <span className="font-semibold text-accent">{vertex}</span>
                    <span className="text-muted">
                      → [{neighbors.join(", ")}]
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-[12px] border border-border bg-surface-elevated/60 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              Operation Log
            </p>
            <p className="mt-1 font-mono text-xs text-foreground">{log}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BstTreeSvg({ root }: { root: BstNode | null }) {
  if (!root) {
    return (
      <p className="font-mono text-xs text-muted">Tree is currently empty.</p>
    );
  }

  interface Positioned {
    val: number;
    x: number;
    y: number;
    px?: number;
    py?: number;
  }

  const nodes: Positioned[] = [];
  function walk(
    node: BstNode | null,
    x: number,
    y: number,
    spread: number,
    px?: number,
    py?: number
  ) {
    if (!node) return;
    nodes.push({ val: node.val, x, y, px, py });
    walk(node.left, x - spread, y + 54, Math.max(28, spread * 0.52), x, y);
    walk(node.right, x + spread, y + 54, Math.max(28, spread * 0.52), x, y);
  }
  walk(root, 240, 32, 95);

  return (
    <svg viewBox="0 0 480 210" className="mx-auto h-48 w-full max-w-lg">
      {nodes.map((n, idx) =>
        n.px !== undefined && n.py !== undefined ? (
          <line
            key={`edge-${idx}`}
            x1={n.px}
            y1={n.py}
            x2={n.x}
            y2={n.y}
            stroke="var(--border-strong)"
            strokeWidth={1.75}
          />
        ) : null
      )}
      {nodes.map((n, idx) => (
        <g key={`node-${idx}`}>
          <circle
            cx={n.x}
            cy={n.y}
            r={16}
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth={1.75}
          />
          <text
            x={n.x}
            y={n.y + 4}
            textAnchor="middle"
            fill="var(--foreground)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            {n.val}
          </text>
        </g>
      ))}
    </svg>
  );
}
