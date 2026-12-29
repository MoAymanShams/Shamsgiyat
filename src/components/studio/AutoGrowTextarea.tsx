"use client";

import {
  useEffect,
  useRef,
  type TextareaHTMLAttributes,
} from "react";

interface AutoGrowTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  minHeightPx?: number;
}

/**
 * Automatically expands vertically as content grows while still allowing
 * manual vertical resizing (`resize-y`).
 */
export function AutoGrowTextarea({
  value,
  minHeightPx = 84,
  className = "",
  style,
  ...props
}: AutoGrowTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, minHeightPx)}px`;
  }, [value, minHeightPx]);

  return (
    <textarea
      ref={ref}
      value={value}
      style={{ minHeight: `${minHeightPx}px`, ...style }}
      className={`resize-y ${className}`}
      {...props}
    />
  );
}
