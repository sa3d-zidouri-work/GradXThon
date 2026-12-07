// The light and dark switch: light is the default look; pressed, the whole site turns to
// ceremony night. Shows a moon in light and a sun in dark, the look it switches to.
// Requirement: light mode by default with a dark mode switch. Owner: stream 3 (app shell and cards).
"use client";

import { applyTheme } from "@/lib/theme";
import { useJourneyStore } from "@/state/journey-store";
import { IconButton } from "./IconButton";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const theme = useJourneyStore((state) => state.theme);
  const setTheme = useJourneyStore((state) => state.setTheme);
  const isDark = theme === "dark";

  function switchTheme() {
    const next = isDark ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  return (
    <IconButton label="الوضع الليلي" aria-pressed={isDark} onClick={switchTheme}>
      {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
    </IconButton>
  );
}
