import { cn } from "@/lib/utils/cn";

interface MonogramProps {
  size?: number;
  variant?: "default" | "mono" | "inverted";
  className?: string;
}

/**
 * Custom geometric "DO" monogram for DHruv OS.
 * Combines a chamfered architectural D frame with an interlocking O aperture and kernel node.
 */
export function DhruvMonogram({
  size = 28,
  variant = "default",
  className,
}: MonogramProps) {
  const isMono = variant === "mono";
  const isInverted = variant === "inverted";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7.5"
        className={cn(
          isMono
            ? "fill-transparent stroke-current"
            : isInverted
              ? "fill-foreground stroke-border"
              : "fill-surface-elevated stroke-border-strong"
        )}
        strokeWidth="1.25"
      />
      {/* Architectural D frame */}
      <path
        d="M7 9.25H12.25C15.15 9.25 17.5 11.6 17.5 14.5V17.5C17.5 20.4 15.15 22.75 12.25 22.75H7V9.25Z"
        className={cn(
          isMono
            ? "stroke-current"
            : isInverted
              ? "stroke-background"
              : "stroke-foreground"
        )}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Interlocking O aperture */}
      <rect
        x="13.75"
        y="11.25"
        width="11.25"
        height="9.5"
        rx="4.75"
        className={isMono ? "stroke-current" : "stroke-accent"}
        strokeWidth="2"
      />
      {/* Precision kernel node */}
      <circle
        cx="19.375"
        cy="16"
        r="1.65"
        className={isMono ? "fill-current" : "fill-success"}
      />
    </svg>
  );
}

interface LogoProps {
  compact?: boolean;
  showTag?: boolean;
  className?: string;
}

export function DhruvLogo({
  compact = false,
  showTag = true,
  className,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <DhruvMonogram size={compact ? 26 : 30} />
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-[15px] font-semibold tracking-tight text-foreground sm:text-base">
          DHruv
        </span>
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
          OS
        </span>
        {showTag && !compact ? (
          <span className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted lg:inline-block">
            v0.1
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function DhruvAppIcon({
  size = 44,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "inline-flex items-center justify-center rounded-xl border border-border-strong bg-surface-elevated shadow-sm",
        className
      )}
    >
      <DhruvMonogram size={Math.round(size * 0.68)} />
    </div>
  );
}

export function DhruvLoader({
  size = 24,
  label = "Loading DHruv OS",
  className,
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center gap-2", className)}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className="animate-pulse"
        aria-hidden="true"
      >
        <path
          d="M7 9.25H12.25C15.15 9.25 17.5 11.6 17.5 14.5V17.5C17.5 20.4 15.15 22.75 12.25 22.75H7V9.25Z"
          className="stroke-foreground"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect
          x="13.75"
          y="11.25"
          width="11.25"
          height="9.5"
          rx="4.75"
          className="stroke-accent"
          strokeWidth="2.2"
        />
        <circle cx="19.375" cy="16" r="1.8" className="fill-success" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
