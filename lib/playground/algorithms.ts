export type AlgorithmId =
  | "linear-search"
  | "binary-search"
  | "bubble-sort"
  | "selection-sort"
  | "insertion-sort"
  | "merge-sort"
  | "quick-sort"
  | "bfs"
  | "dfs"
  | "dijkstra";

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  kind: "search" | "sort" | "graph";
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  space: string;
  description: string;
}

export interface ArrayStep {
  kind: "array";
  values: number[];
  activeIndices: number[];
  swappedIndices: number[];
  sortedIndices: number[];
  foundIndex?: number;
  explanation: string;
}

export interface GraphNodeDef {
  id: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  weight: number;
}

export interface GraphStep {
  kind: "graph";
  currentNode: string | null;
  visitedNodes: string[];
  frontierNodes: string[];
  distances?: Record<string, number>;
  activeEdge?: [string, string];
  explanation: string;
}

export type AlgorithmStep = ArrayStep | GraphStep;

export const PLAYGROUND_GRAPH_NODES: GraphNodeDef[] = [
  { id: "A", x: 70, y: 140 },
  { id: "B", x: 200, y: 60 },
  { id: "C", x: 200, y: 220 },
  { id: "D", x: 350, y: 60 },
  { id: "E", x: 350, y: 220 },
  { id: "F", x: 480, y: 140 },
];

export const PLAYGROUND_GRAPH_EDGES: GraphEdgeDef[] = [
  { from: "A", to: "B", weight: 4 },
  { from: "A", to: "C", weight: 2 },
  { from: "B", to: "C", weight: 1 },
  { from: "B", to: "D", weight: 5 },
  { from: "C", to: "E", weight: 8 },
  { from: "C", to: "D", weight: 4 },
  { from: "D", to: "E", weight: 2 },
  { from: "D", to: "F", weight: 6 },
  { from: "E", to: "F", weight: 3 },
];

export const ALGORITHMS: AlgorithmMeta[] = [
  {
    id: "linear-search",
    name: "Linear Search",
    kind: "search",
    timeBest: "O(1)",
    timeAverage: "O(n)",
    timeWorst: "O(n)",
    space: "O(1)",
    description: "Scans each index sequentially until the target value is matched or the array ends.",
  },
  {
    id: "binary-search",
    name: "Binary Search",
    kind: "search",
    timeBest: "O(1)",
    timeAverage: "O(log n)",
    timeWorst: "O(log n)",
    space: "O(1)",
    description: "Halves a sorted search interval at the midpoint on every comparison.",
  },
  {
    id: "bubble-sort",
    name: "Bubble Sort",
    kind: "sort",
    timeBest: "O(n)",
    timeAverage: "O(n²)",
    timeWorst: "O(n²)",
    space: "O(1)",
    description: "Repeatedly compares adjacent elements and swaps out-of-order pairs toward the end.",
  },
  {
    id: "selection-sort",
    name: "Selection Sort",
    kind: "sort",
    timeBest: "O(n²)",
    timeAverage: "O(n²)",
    timeWorst: "O(n²)",
    space: "O(1)",
    description: "Selects the minimum unsorted element on each pass and places it at the sorted boundary.",
  },
  {
    id: "insertion-sort",
    name: "Insertion Sort",
    kind: "sort",
    timeBest: "O(n)",
    timeAverage: "O(n²)",
    timeWorst: "O(n²)",
    space: "O(1)",
    description: "Builds the sorted prefix one item at a time by shifting larger elements right.",
  },
  {
    id: "merge-sort",
    name: "Merge Sort",
    kind: "sort",
    timeBest: "O(n log n)",
    timeAverage: "O(n log n)",
    timeWorst: "O(n log n)",
    space: "O(n)",
    description: "Divide-and-conquer algorithm that splits recursively and merges sorted subarrays.",
  },
  {
    id: "quick-sort",
    name: "Quick Sort",
    kind: "sort",
    timeBest: "O(n log n)",
    timeAverage: "O(n log n)",
    timeWorst: "O(n²)",
    space: "O(log n)",
    description: "Partitions elements around a pivot so smaller values sit left and larger values sit right.",
  },
  {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    kind: "graph",
    timeBest: "O(V + E)",
    timeAverage: "O(V + E)",
    timeWorst: "O(V + E)",
    space: "O(V)",
    description: "Explores graph vertices level-by-level using a FIFO queue.",
  },
  {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    kind: "graph",
    timeBest: "O(V + E)",
    timeAverage: "O(V + E)",
    timeWorst: "O(V + E)",
    space: "O(V)",
    description: "Explores as deep as possible along each branch using a LIFO stack before backtracking.",
  },
  {
    id: "dijkstra",
    name: "Dijkstra's Shortest Path",
    kind: "graph",
    timeBest: "O((V + E) log V)",
    timeAverage: "O((V + E) log V)",
    timeWorst: "O((V + E) log V)",
    space: "O(V)",
    description: "Greedily relaxes edge weights from the source vertex to compute shortest distances.",
  },
];

function buildAdjacency() {
  const adj: Record<string, { to: string; weight: number }[]> = {};
  for (const node of PLAYGROUND_GRAPH_NODES) adj[node.id] = [];
  for (const edge of PLAYGROUND_GRAPH_EDGES) {
    adj[edge.from].push({ to: edge.to, weight: edge.weight });
    adj[edge.to].push({ to: edge.from, weight: edge.weight });
  }
  for (const key of Object.keys(adj)) {
    adj[key].sort((a, b) => a.to.localeCompare(b.to));
  }
  return adj;
}

export function generateAlgorithmSteps(
  id: AlgorithmId,
  rawArray: number[],
  target: number,
  startNode = "A"
): AlgorithmStep[] {
  const arr = [...rawArray];

  if (id === "linear-search") {
    const steps: ArrayStep[] = [
      {
        kind: "array",
        values: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: [],
        explanation: `Starting Linear Search for target ${target}.`,
      },
    ];
    for (let i = 0; i < arr.length; i += 1) {
      if (arr[i] === target) {
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [i],
          swappedIndices: [],
          sortedIndices: [],
          foundIndex: i,
          explanation: `Index ${i}: ${arr[i]} === ${target}. Target found!`,
        });
        return steps;
      }
      steps.push({
        kind: "array",
        values: [...arr],
        activeIndices: [i],
        swappedIndices: [],
        sortedIndices: [],
        explanation: `Index ${i}: ${arr[i]} != ${target}. Advancing to next element.`,
      });
    }
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: [],
      explanation: `Reached end of array. Target ${target} is not present.`,
    });
    return steps;
  }

  if (id === "binary-search") {
    const sorted = [...arr].sort((a, b) => a - b);
    const steps: ArrayStep[] = [
      {
        kind: "array",
        values: [...sorted],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: sorted.map((_, idx) => idx),
        explanation: `Binary Search requires sorted input. Searching for ${target} across indices [0..${sorted.length - 1}].`,
      },
    ];
    let lo = 0;
    let hi = sorted.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (sorted[mid] === target) {
        steps.push({
          kind: "array",
          values: [...sorted],
          activeIndices: [lo, mid, hi],
          swappedIndices: [],
          sortedIndices: [],
          foundIndex: mid,
          explanation: `lo=${lo}, hi=${hi}, mid=${mid}: sorted[${mid}]=${sorted[mid]} matches ${target}!`,
        });
        return steps;
      }
      if (sorted[mid] < target) {
        steps.push({
          kind: "array",
          values: [...sorted],
          activeIndices: [lo, mid, hi],
          swappedIndices: [],
          sortedIndices: [],
          explanation: `lo=${lo}, hi=${hi}, mid=${mid}: ${sorted[mid]} < ${target}, discarding left half (lo -> ${mid + 1}).`,
        });
        lo = mid + 1;
      } else {
        steps.push({
          kind: "array",
          values: [...sorted],
          activeIndices: [lo, mid, hi],
          swappedIndices: [],
          sortedIndices: [],
          explanation: `lo=${lo}, hi=${hi}, mid=${mid}: ${sorted[mid]} > ${target}, discarding right half (hi -> ${mid - 1}).`,
        });
        hi = mid - 1;
      }
    }
    steps.push({
      kind: "array",
      values: [...sorted],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: [],
      explanation: `Search interval exhausted (lo > hi). Target ${target} not found.`,
    });
    return steps;
  }

  if (id === "bubble-sort") {
    const steps: ArrayStep[] = [];
    const sorted: number[] = [];
    for (let i = 0; i < arr.length; i += 1) {
      let swapped = false;
      for (let j = 0; j < arr.length - i - 1; j += 1) {
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [j, j + 1],
          swappedIndices: [],
          sortedIndices: [...sorted],
          explanation: `Compare arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}.`,
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swapped = true;
          steps.push({
            kind: "array",
            values: [...arr],
            activeIndices: [],
            swappedIndices: [j, j + 1],
            sortedIndices: [...sorted],
            explanation: `Swap indices ${j} and ${j + 1} because ${arr[j + 1]} > ${arr[j]}.`,
          });
        }
      }
      sorted.push(arr.length - 1 - i);
      if (!swapped) break;
    }
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: arr.map((_, idx) => idx),
      explanation: "Bubble Sort complete. Array is sorted in ascending order.",
    });
    return steps;
  }

  if (id === "selection-sort") {
    const steps: ArrayStep[] = [];
    const sorted: number[] = [];
    for (let i = 0; i < arr.length; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < arr.length; j += 1) {
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [minIdx, j],
          swappedIndices: [],
          sortedIndices: [...sorted],
          explanation: `Current min at index ${minIdx} (${arr[minIdx]}), inspecting index ${j} (${arr[j]}).`,
        });
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [],
          swappedIndices: [i, minIdx],
          sortedIndices: [...sorted],
          explanation: `Swap minimum element into sorted position ${i} (swapped ${i} and ${minIdx}).`,
        });
      }
      sorted.push(i);
    }
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: arr.map((_, idx) => idx),
      explanation: "Selection Sort complete.",
    });
    return steps;
  }

  if (id === "insertion-sort") {
    const steps: ArrayStep[] = [];
    for (let i = 1; i < arr.length; i += 1) {
      const key = arr[i];
      let j = i - 1;
      steps.push({
        kind: "array",
        values: [...arr],
        activeIndices: [i],
        swappedIndices: [],
        sortedIndices: Array.from({ length: i }, (_, idx) => idx),
        explanation: `Pick key=${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
      });
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [j],
          swappedIndices: [j, j + 1],
          sortedIndices: Array.from({ length: i }, (_, idx) => idx),
          explanation: `Shift arr[${j}]=${arr[j]} right to index ${j + 1}.`,
        });
        j -= 1;
      }
      arr[j + 1] = key;
      steps.push({
        kind: "array",
        values: [...arr],
        activeIndices: [j + 1],
        swappedIndices: [],
        sortedIndices: Array.from({ length: i + 1 }, (_, idx) => idx),
        explanation: `Insert key=${key} at index ${j + 1}.`,
      });
    }
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: arr.map((_, idx) => idx),
      explanation: "Insertion Sort complete.",
    });
    return steps;
  }

  if (id === "merge-sort") {
    const steps: ArrayStep[] = [];
    function mergeSort(l: number, r: number) {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);

      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
          arr[k] = left[i];
          i += 1;
        } else {
          arr[k] = right[j];
          j += 1;
        }
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [k],
          swappedIndices: [l, r],
          sortedIndices: [],
          explanation: `Merge [${l}..${m}] and [${m + 1}..${r}]: wrote ${arr[k]} at index ${k}.`,
        });
        k += 1;
      }
      while (i < left.length) {
        arr[k] = left[i];
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [k],
          swappedIndices: [],
          sortedIndices: [],
          explanation: `Copy remaining left value ${arr[k]} to index ${k}.`,
        });
        i += 1;
        k += 1;
      }
      while (j < right.length) {
        arr[k] = right[j];
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [k],
          swappedIndices: [],
          sortedIndices: [],
          explanation: `Copy remaining right value ${arr[k]} to index ${k}.`,
        });
        j += 1;
        k += 1;
      }
    }
    mergeSort(0, arr.length - 1);
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: arr.map((_, idx) => idx),
      explanation: "Merge Sort complete.",
    });
    return steps;
  }

  if (id === "quick-sort") {
    const steps: ArrayStep[] = [];
    const sorted = new Set<number>();

    function partition(lo: number, hi: number): number {
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j += 1) {
        steps.push({
          kind: "array",
          values: [...arr],
          activeIndices: [j, hi],
          swappedIndices: [],
          sortedIndices: Array.from(sorted),
          explanation: `Pivot=${pivot} (idx ${hi}): compare arr[${j}]=${arr[j]}.`,
        });
        if (arr[j] < pivot) {
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            steps.push({
              kind: "array",
              values: [...arr],
              activeIndices: [hi],
              swappedIndices: [i, j],
              sortedIndices: Array.from(sorted),
              explanation: `Swap arr[${i}] and arr[${j}] so smaller value moves left of pivot.`,
            });
          }
          i += 1;
        }
      }
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      sorted.add(i);
      steps.push({
        kind: "array",
        values: [...arr],
        activeIndices: [],
        swappedIndices: [i, hi],
        sortedIndices: Array.from(sorted),
        explanation: `Place pivot ${pivot} in final sorted index ${i}.`,
      });
      return i;
    }

    function quickSort(lo: number, hi: number) {
      if (lo > hi) return;
      if (lo === hi) {
        sorted.add(lo);
        return;
      }
      const p = partition(lo, hi);
      quickSort(lo, p - 1);
      quickSort(p + 1, hi);
    }

    quickSort(0, arr.length - 1);
    steps.push({
      kind: "array",
      values: [...arr],
      activeIndices: [],
      swappedIndices: [],
      sortedIndices: arr.map((_, idx) => idx),
      explanation: "Quick Sort complete.",
    });
    return steps;
  }

  // Graph algorithms: BFS, DFS, Dijkstra
  const adj = buildAdjacency();
  const root = adj[startNode] ? startNode : "A";

  if (id === "bfs") {
    const visited = new Set<string>([root]);
    const queue = [root];
    const steps: GraphStep[] = [
      {
        kind: "graph",
        currentNode: root,
        visitedNodes: [root],
        frontierNodes: [root],
        explanation: `Initialize BFS queue with start vertex ${root}.`,
      },
    ];
    while (queue.length > 0) {
      const current = queue.shift()!;
      steps.push({
        kind: "graph",
        currentNode: current,
        visitedNodes: Array.from(visited),
        frontierNodes: [...queue],
        explanation: `Dequeue vertex ${current} and inspect its neighbors.`,
      });
      for (const edge of adj[current]) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push(edge.to);
          steps.push({
            kind: "graph",
            currentNode: current,
            visitedNodes: Array.from(visited),
            frontierNodes: [...queue],
            activeEdge: [current, edge.to],
            explanation: `Discover ${edge.to} via edge (${current} → ${edge.to}); enqueue ${edge.to}.`,
          });
        }
      }
    }
    steps.push({
      kind: "graph",
      currentNode: null,
      visitedNodes: Array.from(visited),
      frontierNodes: [],
      explanation: `BFS complete. Visit order: ${Array.from(visited).join(" → ")}.`,
    });
    return steps;
  }

  if (id === "dfs") {
    const visited = new Set<string>();
    const order: string[] = [];
    const stack = [root];
    const steps: GraphStep[] = [
      {
        kind: "graph",
        currentNode: root,
        visitedNodes: [],
        frontierNodes: [root],
        explanation: `Push start vertex ${root} onto DFS stack.`,
      },
    ];

    while (stack.length > 0) {
      const current = stack.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);
      order.push(current);

      const neighbors = [...adj[current]].reverse();
      for (const edge of neighbors) {
        if (!visited.has(edge.to)) {
          stack.push(edge.to);
        }
      }
      steps.push({
        kind: "graph",
        currentNode: current,
        visitedNodes: [...order],
        frontierNodes: [...stack],
        explanation: `Visit ${current}; push unvisited neighbors onto stack [${stack.join(", ") || "empty"}].`,
      });
    }

    steps.push({
      kind: "graph",
      currentNode: null,
      visitedNodes: order,
      frontierNodes: [],
      explanation: `DFS complete. Traversal order: ${order.join(" → ")}.`,
    });
    return steps;
  }

  // Dijkstra's Shortest Path
  const dist: Record<string, number> = {};
  for (const node of PLAYGROUND_GRAPH_NODES) {
    dist[node.id] = node.id === root ? 0 : Infinity;
  }
  const visited = new Set<string>();
  const steps: GraphStep[] = [
    {
      kind: "graph",
      currentNode: root,
      visitedNodes: [],
      frontierNodes: [root],
      distances: { ...dist },
      explanation: `Initialize dist[${root}] = 0 and all other vertices = ∞.`,
    },
  ];

  while (visited.size < PLAYGROUND_GRAPH_NODES.length) {
    let bestNode: string | null = null;
    let bestDist = Infinity;
    for (const node of PLAYGROUND_GRAPH_NODES) {
      if (!visited.has(node.id) && dist[node.id] < bestDist) {
        bestDist = dist[node.id];
        bestNode = node.id;
      }
    }
    if (!bestNode) break;
    visited.add(bestNode);

    steps.push({
      kind: "graph",
      currentNode: bestNode,
      visitedNodes: Array.from(visited),
      frontierNodes: PLAYGROUND_GRAPH_NODES.filter(
        (n) => !visited.has(n.id) && dist[n.id] < Infinity
      ).map((n) => n.id),
      distances: { ...dist },
      explanation: `Select unvisited vertex ${bestNode} with smallest known distance (${dist[bestNode]}).`,
    });

    for (const edge of adj[bestNode]) {
      if (visited.has(edge.to)) continue;
      const candidate = dist[bestNode] + edge.weight;
      if (candidate < dist[edge.to]) {
        dist[edge.to] = candidate;
        steps.push({
          kind: "graph",
          currentNode: bestNode,
          visitedNodes: Array.from(visited),
          frontierNodes: PLAYGROUND_GRAPH_NODES.filter(
            (n) => !visited.has(n.id) && dist[n.id] < Infinity
          ).map((n) => n.id),
          distances: { ...dist },
          activeEdge: [bestNode, edge.to],
          explanation: `Relax edge (${bestNode} → ${edge.to}, w=${edge.weight}): update dist[${edge.to}] = ${candidate}.`,
        });
      }
    }
  }

  steps.push({
    kind: "graph",
    currentNode: null,
    visitedNodes: Array.from(visited),
    frontierNodes: [],
    distances: { ...dist },
    explanation: `Dijkstra complete from ${root}: ${Object.entries(dist)
      .map(([k, v]) => `${k}=${v === Infinity ? "∞" : v}`)
      .join(", ")}.`,
  });
  return steps;
}
