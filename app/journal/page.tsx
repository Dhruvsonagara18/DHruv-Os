import { ModulePlaceholder } from "@/components/layout/ModulePlaceholder";

export const metadata = {
  title: "Engineering Journal",
};

export default function JournalPage() {
  return (
    <ModulePlaceholder
      code="Module 06 • Engineering Journal"
      title="Technical Notes & Build Logs"
      subtitle="Markdown & MDX technical publishing platform with syntax highlighting, category/tag filtering, reading time, and draft/published workflow managed from the Control Room."
      phaseLabel="Scheduled: Phase 2 & 4"
      plannedCapabilities={[
        "MDX & Markdown rendering with syntax-highlighted technical code blocks",
        "Categories, tags, reading time estimation, and full-text search integration",
        "Draft, published, and archived visibility states stored in PostgreSQL",
        "Direct authoring and publishing workflow inside /admin",
      ]}
      primaryAction={{ label: "Explore Command Center", href: "/" }}
    />
  );
}
