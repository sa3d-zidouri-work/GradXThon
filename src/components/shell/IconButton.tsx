// A round icon button with a spoken label, used for the header tools (time machine, easy-read,
// edit my details). Pressed and expanded states turn gold. Owner: stream 3 (app shell and cards).
"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export function IconButton({ label, children, ...buttonProps }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink transition-colors hover:border-line-strong aria-expanded:border-brand aria-expanded:bg-brand aria-expanded:text-on-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand"
      {...buttonProps}
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}
