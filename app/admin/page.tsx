import { ModulePlaceholder } from "@/components/layout/ModulePlaceholder";

export const metadata = {
  title: "Private Control Room",
};

export default function AdminPage() {
  return (
    <ModulePlaceholder
      code="Module 07 • Private Control Room"
      title="Authenticated CMS & Configuration"
      subtitle="Protected administrative workspace to manage profile, education, projects, architecture graphs, skills, journal articles, messages, and site settings without editing code."
      phaseLabel="Scheduled: Phase 3 & 4"
      plannedCapabilities={[
        "Server-verified Auth.js authentication with secure HTTP-only cookies & middleware guards",
        "Full CRUD for Profile, Education, Experience, Achievements, and Skills",
        "Project editor with status transitions, screenshots, and React Flow node/edge editing",
        "Journal Markdown editor, Contact inbox triage, and Site Settings management",
      ]}
      primaryAction={{ label: "Return Home", href: "/" }}
    />
  );
}
