import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, label, hint, error, leftIcon, rightSlot, id, ...props },
  ref
) {
  const inputId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
        >
          {label}
        </label>
      ) : null}
      <div
        className={cn(
          "flex h-10 items-center gap-2 rounded-[10px] border bg-surface px-3 transition-colors focus-within:border-accent",
          error ? "border-danger" : "border-border hover:border-border-strong"
        )}
      >
        {leftIcon ? <span className="text-muted shrink-0">{leftIcon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full bg-transparent text-sm text-foreground placeholder:text-muted/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        {rightSlot ? <span className="shrink-0">{rightSlot}</span> : null}
      </div>
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
});

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, label, hint, error, id, ...props }, ref) {
    const areaId = id ?? props.name;

    return (
      <div className="flex flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={areaId}
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
          >
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={areaId}
          className={cn(
            "min-h-[110px] w-full rounded-[10px] border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 transition-colors focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-danger" : "border-border hover:border-border-strong",
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-danger">{error}</p>
        ) : hint ? (
          <p className="text-xs text-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);
