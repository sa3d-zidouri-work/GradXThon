// A sheet over the journey: slides up from the bottom on phones, sits in the middle on wide
// screens. Closes with its button, the backdrop or Escape. Used by the maps and family sheets.
// Owner: stream 3 (app shell and cards).
"use client";

import { motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { useT } from "@/i18n/use-t";
import { CloseIcon } from "./icons";

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Sheet({ title, onClose, children }: SheetProps) {
  const t = useT();
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
      <motion.button
        type="button"
        aria-label={t("shell.close")}
        className="absolute inset-0 bg-ink/40 dark:bg-black/60"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-page sm:rounded-3xl"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
      >
        <header className="flex items-center justify-between border-b border-line bg-card px-5 py-4">
          <h2 className="text-lg font-bold text-brand">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full hover:bg-subtle"
          >
            <CloseIcon className="size-5" />
            <span className="sr-only">{t("shell.close")}</span>
          </button>
        </header>
        <div className="overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </motion.section>
    </div>
  );
}
