import { ModulePlaceholder } from "@/components/layout/ModulePlaceholder";

export const metadata = {
  title: "Engineering Playground",
};

export default function PlaygroundPage() {
  return (
    <ModulePlaceholder
      code="Module 04 • Engineering Playground"
      title="Interactive Technical Laboratory"
      subtitle="Algorithm visualizations, mutable data structure state demonstrations, and an isolated in-browser SQLite WASM SQL playground."
      phaseLabel="Scheduled: Phase 5"
      plannedCapabilities={[
        "Searching & sorting: Linear, Binary, Bubble, Selection, Insertion, Merge, Quick Sort",
        "Graph algorithms: BFS, DFS, Dijkstra with play, pause, step-forward & speed controls",
        "Data Structure Lab: Arrays, Linked Lists, Stacks, Queues, Hash Maps, BST, Heaps, Graphs",
        "Isolated SQLite WASM SQL Laboratory (SELECT, JOIN, GROUP BY, INSERT, UPDATE, DELETE)",
      ]}
      primaryAction={{ label: "Explore Projects", href: "/projects" }}
    />
  );
}
