// Lets a station's 3D scene fill the whole screen and come back, for showing it anywhere: a
// small corner button lifts the scene over the page (and asks the browser for real full
// screen where it allows it; iPhone keeps the page-filling view), and the same button or
// Escape brings it back. The scene keeps its own controls, and pinch or scroll still zooms.
// Features 11, 16 and 18 (the 3D scenes, shown full screen). Owner: stream 5.
"use client";

import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FullScreenButton } from "./FullScreenButton";

interface FullScreenStageProps {
  /** Tailwind classes that place the button in a corner the scene's own controls leave free. */
  buttonPlace: string;
  children: ReactNode;
}

export function FullScreenStage({ buttonPlace, children }: FullScreenStageProps) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    // When the browser's own full screen ends (its Escape or gesture), the scene comes back too.
    const followBrowser = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    document.addEventListener("fullscreenchange", followBrowser);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("fullscreenchange", followBrowser);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [expanded]);

  const toggle = () => {
    // Asked inside the tap itself, since browsers allow full screen only from a gesture.
    if (!expanded) void document.documentElement.requestFullscreen?.().catch(() => undefined);
    setExpanded(!expanded);
  };

  const stage = (
    <div className={expanded ? "fixed inset-0 z-50 bg-page" : "relative h-full w-full"}>
      {children}
      <FullScreenButton
        expanded={expanded}
        onToggle={toggle}
        compact
        className={`absolute z-30 flex ${buttonPlace}`}
      />
    </div>
  );
  return expanded ? createPortal(stage, document.body) : stage;
}
