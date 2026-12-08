// The frame every demo-mode screen shares: it covers the page in the current look (light or
// night), centers its content, and closes with the corner button or Escape. Below the tour
// bar, so a running judge tour keeps its controls. Owner: integration (demo).
"use client";

import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { CloseIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";

interface DemoOverlayProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

export function DemoOverlay({ label, onClose, children }: DemoOverlayProps) {
  const t = useT();
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-page"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("demo.close")}
        className="fixed end-4 top-4 z-10 flex size-11 items-center justify-center rounded-full border border-line bg-card text-ink shadow-sm hover:border-brand"
      >
        <CloseIcon className="size-5" />
      </button>
      <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center gap-8 px-5 pt-20 pb-36 sm:px-8">
        {children}
      </div>
    </motion.div>
  );
}
