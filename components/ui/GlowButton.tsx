"use client";

/**
 * From Uiverse.io by gharsh11032000 - https://uiverse.io/gharsh11032000/cuddly-turkey-5
 * MIT License, Copyright (c) gharsh11032000 (Harsh Gupta)
 */

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils/cn";
import styles from "./GlowButton.module.css";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const GlowButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function GlowButton(
  {
    className,
    children = "Button",
    type = "button",
    onPointerMove,
    onPointerLeave,
    onPointerDown,
    onPointerEnter,
    ...props
  },
  ref
) {
  const localRef = useRef<HTMLButtonElement>(null);
  const reduceRef = useRef(false);
  const [ripple, setRipple] = useState(0);

  useEffect(() => {
    reduceRef.current = prefersReducedMotion();
  }, []);

  function assignRef(node: HTMLButtonElement | null) {
    localRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  function track(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event);
    const el = localRef.current;
    if (!el || reduceRef.current || props.disabled) return;

    const bounds = el.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    el.dataset.tracking = "true";
    el.style.setProperty("--mx", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
    el.style.setProperty("--my", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
    el.style.setProperty("--shift-x", `${dx * 0.22}px`);
    el.style.setProperty("--shift-y", `${dy * 0.35}px`);
  }

  function release(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    const el = localRef.current;
    if (!el) return;
    delete el.dataset.tracking;
    el.style.setProperty("--shift-x", "0px");
    el.style.setProperty("--shift-y", "0px");
  }

  function press(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerDown?.(event);
    const el = localRef.current;
    if (!el || props.disabled) return;
    const bounds = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${event.clientX - bounds.left}px`);
    el.style.setProperty("--ry", `${event.clientY - bounds.top}px`);
    setRipple((count) => count + 1);
  }

  return (
    <button
      ref={assignRef}
      type={type}
      className={cn(styles.root, className)}
      onPointerEnter={onPointerEnter}
      onPointerMove={track}
      onPointerLeave={release}
      onPointerDown={press}
      {...props}
    >
      <span className={styles.light} aria-hidden="true" />
      <span
        key={ripple}
        className={styles.ripple}
        data-play={ripple > 0 ? "true" : "false"}
        aria-hidden="true"
      />
      <span className={styles.label}>{children}</span>
    </button>
  );
});
