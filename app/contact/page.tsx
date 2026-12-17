import { ModulePlaceholder } from "@/components/layout/ModulePlaceholder";

export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <ModulePlaceholder
      code="Contact • Direct Intake"
      title="Message Control Room"
      subtitle="Validated contact submission storing messages directly into PostgreSQL for triage inside the Private Control Room."
      phaseLabel="Scheduled: Phase 2 & 3"
      plannedCapabilities={[
        "Zod-validated contact form with spam & rate-limit protection",
        "Direct persistence into ContactMessage table (UNREAD / READ / REPLIED / ARCHIVED)",
        "Owner-verified social and contact links published via Site Settings",
        "Zero exposure of private email addresses until approved by owner",
      ]}
      primaryAction={{ label: "Back to Command Center", href: "/" }}
    />
  );
}
