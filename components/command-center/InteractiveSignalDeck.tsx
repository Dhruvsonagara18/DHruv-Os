"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowUpRight, FlaskConical, Layers } from "lucide-react";
import { AuroraCard } from "@/components/ui/AuroraCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { cn } from "@/lib/utils/cn";

const SURFACES = [
  {
    id: "projects",
    href: "/projects",
    kicker: "Case studies",
    title: "Projects",
    detail: "Architectures, decisions, and the systems behind them.",
    action: "Open Projects",
    icon: Layers,
  },
  {
    id: "playground",
    href: "/playground",
    kicker: "Laboratories",
    title: "Playground",
    detail: "Step through algorithms, structures, and isolated SQL.",
    action: "Launch Lab",
    icon: FlaskConical,
  },
  {
    id: "intelligence",
    href: "/intelligence",
    kicker: "Telemetry",
    title: "Intelligence",
    detail: "Cached GitHub signals, with the source time attached.",
    action: "View Signals",
    icon: Activity,
  },
] as const;

export function InteractiveSignalDeck() {
  const router = useRouter();
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stageRef = useRef<HTMLElement>(null);
  const armed = SURFACES[selected];

  function focusCard(index: number) {
    setSelected(index);
    cardRefs.current[index]?.focus();
  }

  function choose(index: number) {
    if (index === selected) {
      router.push(SURFACES[index].href);
      return;
    }
    focusCard(index);
  }

  function roam(index: number, key: string) {
    if (key === "ArrowRight" || key === "ArrowDown") {
      focusCard((index + 1) % SURFACES.length);
      return true;
    }
    if (key === "ArrowLeft" || key === "ArrowUp") {
      focusCard((index - 1 + SURFACES.length) % SURFACES.length);
      return true;
    }
    return false;
  }

  return (
    <section
      ref={stageRef}
      className="relative mt-16 rounded-[20px] border border-border bg-surface/40 px-4 py-8 sm:px-8 sm:py-10 lg:mt-20"
      onPointerMove={(event) => {
        const stage = stageRef.current;
        if (!stage) return;
        const bounds = stage.getBoundingClientRect();
        stage.style.setProperty("--sx", `${event.clientX - bounds.left}px`);
        stage.style.setProperty("--sy", `${event.clientY - bounds.top}px`);
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px] opacity-80"
        style={{
          background:
            "radial-gradient(440px circle at var(--sx, 70%) var(--sy, 30%), rgba(232, 28, 255, 0.16), rgba(64, 201, 255, 0.07) 42%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-md space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
            Direct launch
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Aim a card. Arm it. Launch.
          </h2>
          <p className="text-sm leading-6 text-muted">
            The gradient shells follow the pointer. Click a card once to arm it,
            again to open it, or send the armed surface with the glow control.
            Arrow keys move the selection.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            Armed · {armed.title}
            {hovered !== null && hovered !== selected
              ? ` · hovering ${SURFACES[hovered].title}`
              : ""}
          </p>
          <GlowButton onClick={() => router.push(armed.href)}>
            {armed.action}
          </GlowButton>
        </div>

        <div
          role="radiogroup"
          aria-label="Launch surfaces"
          className="flex flex-wrap items-center justify-center gap-8 sm:gap-10"
        >
          {SURFACES.map((surface, index) => {
            const Icon = surface.icon;
            const isArmed = index === selected;
            const dimmed = hovered !== null && hovered !== index;
            return (
              <div
                key={surface.id}
                className={cn(
                  "transition-transform duration-300",
                  dimmed && "translate-y-2 scale-[0.97] opacity-75"
                )}
              >
                <AuroraCard
                  ref={(node) => {
                    cardRefs.current[index] = node;
                  }}
                  active={isArmed}
                  role="radio"
                  aria-checked={isArmed}
                  aria-label={`${surface.title}. ${surface.detail}`}
                  tabIndex={isArmed ? 0 : -1}
                  onPointerEnter={() => setHovered(index)}
                  onPointerLeave={() =>
                    setHovered((current) => (current === index ? null : current))
                  }
                  onClick={() => choose(index)}
                  onKeyDown={(event) => {
                    if (roam(index, event.key)) event.preventDefault();
                  }}
                >
                  <div className="flex h-full flex-col justify-between p-4">
                    <div className="flex items-start justify-between gap-2 text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,0.35)]">
                        {surface.kicker}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14081f]/35 backdrop-blur-[2px]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#14081f]/55 p-3 text-white shadow-[0_10px_24px_-16px_rgba(0,0,0,0.8)] backdrop-blur-[2px]">
                      <p className="font-display text-lg font-semibold leading-tight">
                        {surface.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-4 text-white/80">
                        {surface.detail}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/90">
                        {isArmed ? "Armed" : "Arm"}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </AuroraCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
