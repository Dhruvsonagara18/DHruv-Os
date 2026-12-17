"use client";

/**
 * From Uiverse.io by PriyanshuGupta28 - https://uiverse.io/PriyanshuGupta28/cuddly-gecko-29
 * MIT License, Copyright (c) PriyanshuGupta28 (Priyanshu Gupta)
 */

import {
  forwardRef,
  useEffect,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils/cn";
import styles from "./AuroraCard.module.css";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function restingTransform(active: boolean) {
  return active
    ? "perspective(720px) rotateX(0deg) rotateY(0deg) translateY(-10px) scale(1.045)"
    : "perspective(720px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)";
}

export interface AuroraCardProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
}

export const AuroraCard = forwardRef<HTMLDivElement, AuroraCardProps>(
  function AuroraCard(
  {
    className,
    children,
    active = false,
    onPointerMove,
    onPointerLeave,
    onPointerEnter,
    onKeyDown,
    ...props
  },
  forwardedRef
) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceRef = useRef(false);

  useEffect(() => {
    reduceRef.current = prefersReducedMotion();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.tracking === "true") return;
    el.style.transform = reduceRef.current ? "" : restingTransform(active);
  }, [active]);

  function track(event: ReactPointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || reduceRef.current) return;

    const bounds = el.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width;
    const py = (event.clientY - bounds.top) / bounds.height;
    const rotateX = (0.5 - py) * 16;
    const rotateY = (px - 0.5) * 18;

    el.dataset.tracking = "true";
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    el.style.transform = `perspective(720px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px) scale(1.04)`;
  }

  function release(event: ReactPointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    const el = ref.current;
    if (!el) return;
    delete el.dataset.tracking;
    el.style.transform = reduceRef.current ? "" : restingTransform(active);
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !props.onClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
    }
  }

  function assignRef(node: HTMLDivElement | null) {
    ref.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }

  return (
    <div
      ref={assignRef}
      data-active={active ? "true" : "false"}
      className={cn(styles.card, className)}
      onPointerEnter={onPointerEnter}
      onPointerMove={track}
      onPointerLeave={release}
      onKeyDown={onKey}
      {...props}
    >
      <div className={styles.glare} aria-hidden="true" />
      <div className={styles.sheen} aria-hidden="true" />
      <div className={styles.body}>{children}</div>
    </div>
  );
});
