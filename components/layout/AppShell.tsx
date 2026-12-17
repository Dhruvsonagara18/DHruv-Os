import { Suspense, type ReactNode } from "react";
import { AssistantDrawer } from "@/components/assistant/AssistantDrawer";
import { CommandPalette } from "@/components/command-palette/CommandPalette";
import { Footer } from "@/components/layout/Footer";
import { TopNav } from "@/components/layout/TopNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-os-grid opacity-75"
      />
      <Suspense
        fallback={
          <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/85 backdrop-blur-md" />
        }
      >
        <TopNav />
      </Suspense>
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
      <CommandPalette />
      <AssistantDrawer />
    </div>
  );
}
