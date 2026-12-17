import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "icon"
  | "link"
  | "destructive"
  | "toolbar";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-[#0B0D10] font-medium hover:bg-accent-hover active:translate-y-[0.5px] shadow-xs",
  secondary:
    "bg-surface-elevated text-foreground border border-border hover:border-border-strong hover:bg-surface",
  outline:
    "bg-transparent text-foreground border border-border hover:border-border-strong hover:bg-surface-elevated/60",
  ghost:
    "bg-transparent text-muted hover:text-foreground hover:bg-surface-elevated/70",
  icon: "bg-surface text-muted border border-border hover:text-foreground hover:border-border-strong hover:bg-surface-elevated",
  link: "bg-transparent text-accent hover:text-accent-hover underline-offset-4 hover:underline p-0 h-auto",
  destructive:
    "bg-danger-subtle text-danger border border-danger/30 hover:bg-danger/20",
  toolbar:
    "bg-surface-elevated/80 text-foreground border border-border hover:border-border-strong font-mono text-xs",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-md gap-1.5",
  md: "h-10 px-4 text-sm rounded-[10px] gap-2",
  lg: "h-11 px-5 text-sm rounded-[10px] gap-2.5",
  icon: "h-9 w-9 p-0 rounded-[10px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) {
    const resolvedSize = variant === "icon" && size === "md" ? "icon" : size;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap font-sans transition-colors duration-150 select-none cursor-pointer disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          variant !== "link" && sizeClasses[resolvedSize],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);
