import { PlaygroundWorkspace } from "@/components/playground/PlaygroundWorkspace";

export const metadata = {
  title: "Engineering Playground",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Module 04 • Engineering Playground
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Interactive Engineering Laboratory
        </h1>
        <p className="max-w-3xl text-base leading-7 text-muted">
          Step-by-step algorithm execution, interactive data structure mutations, and an isolated in-browser SQLite WASM SQL sandbox.
        </p>
      </div>

      <PlaygroundWorkspace />
    </div>
  );
}
