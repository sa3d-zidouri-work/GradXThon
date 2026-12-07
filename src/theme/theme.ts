// The two looks of the site: light (the cream KFUPM page) and dark. The colors live in
// src/app/globals.css under [data-theme]; this file names the choices.
// Requirement: a light and dark mode toggle. Owner: integration.

export type Theme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/** The look to show: the person's pick, or the phone's own setting when they have not picked. */
export function resolveTheme(picked: Theme | null, systemPrefersDark: boolean): Theme {
  return picked ?? (systemPrefersDark ? "dark" : "light");
}
