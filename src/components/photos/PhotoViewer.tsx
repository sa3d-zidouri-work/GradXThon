// One photo full size over a dark backdrop, with "احفظ الصورة" (share sheet or download) and
// "ليست أنا", which takes a wrong match out of your album. Closes with its button, the
// backdrop or Escape. Feature: find all your photos. Owner: stream 11 (find my photos).
"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { shareOrDownload } from "@/components/share/save-or-share";
import { useT } from "@/i18n/use-t";
import type { PhotoMatch } from "@/photos/find-my-photos";
import { AlbumPhoto } from "./AlbumPhoto";

interface PhotoViewerProps {
  match: PhotoMatch;
  onClose: () => void;
  onNotMe: () => void;
}

async function savePhoto(match: PhotoMatch) {
  const blob = await (await fetch(match.photo.src)).blob();
  const file = new File([blob], `${match.photo.id}.jpg`, { type: blob.type || "image/jpeg" });
  await shareOrDownload(file, match.photo.caption);
}

export function PhotoViewer({ match, onClose, onNotMe }: PhotoViewerProps) {
  const t = useT();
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
      aria-modal
      aria-label={match.photo.caption}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/90 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        className="w-full max-w-3xl"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 24 }}
      >
        <AlbumPhoto photo={match.photo} yourFace={match.face.box} className="rounded-2xl" />
      </motion.div>
      <p className="font-medium text-white">{match.photo.caption}</p>
      <div className="grid w-full max-w-md grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => savePhoto(match)}
          className="h-12 rounded-2xl bg-brand font-bold text-on-brand"
        >
          {t("photos.savePhoto")}
        </button>
        <button
          type="button"
          onClick={onNotMe}
          className="h-12 rounded-2xl border border-white/40 font-bold text-white hover:bg-white/10"
        >
          {t("photos.notMe")}
        </button>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="h-12 rounded-2xl border border-white/40 font-bold text-white hover:bg-white/10"
        >
          {t("photos.close")}
        </button>
      </div>
    </motion.div>
  );
}
