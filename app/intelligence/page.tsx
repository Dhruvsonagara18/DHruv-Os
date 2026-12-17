import { IntelligenceDashboard } from "@/components/intelligence/IntelligenceDashboard";

export const metadata = {
  title: "Developer Intelligence",
};

export default function IntelligencePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
          Module 03 • Developer Intelligence
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Engineering Telemetry
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Cached external repository and engineering signals with explicit source attribution, sync timestamps, and honest unavailable states.
        </p>
      </div>

      <IntelligenceDashboard />
    </div>
  );
}
