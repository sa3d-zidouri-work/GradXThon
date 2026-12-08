// The graduation pass on its own, over a dark backdrop: it flips in, leans with the phone or
// the mouse, and closes with the button, the backdrop or Escape. In Arabic or English.
// Feature 26 (story card), as a pass. Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useT } from "@/i18n/use-t";
import { GraduationPass } from "./GraduationPass";
import type { PassContent } from "./pass-content";
import { useTilt } from "./use-tilt";

interface GraduationPassDialogProps {
  content: PassContent;
  onClose: () => void;
}

export function GraduationPassDialog({ content, onClose }: GraduationPassDialogProps) {
  const t = useT();
  const tilt = useTilt();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      // Always ceremony night, whatever the page look: its tokens switch to the dark values.
      data-theme="dark"
      aria-modal
      aria-label={t("share.passTitle")}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-black text-white bg-[radial-gradient(circle_at_50%_40%,rgb(245_197_66/0.12),transparent_60%)] p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        initial={{ rotateY: 180, scale: 0.6, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 90, damping: 14 }}
        style={{ transformPerspective: 1200 }}
      >
        <GraduationPass content={content} tilt={tilt} />
      </motion.div>
      <p className="text-sm text-white/70">{t("share.passHint")}</p>
      <button
        ref={closeButton}
        className="rounded-full border border-white/40 px-6 py-2 font-bold hover:bg-white/10"
        onClick={onClose}
      >
        {t("share.close")}
      </button>
    </motion.div>
  );
}
