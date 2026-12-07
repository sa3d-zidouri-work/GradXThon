// The two looks of the site, light (the default) and dark (ceremony night): the saved choice
// sits in the journey store, and <html data-theme> carries it to the CSS tokens
// (src/app/theme.css) and to the 3D scenes. A tiny head script applies the saved look before the
// first paint, so a dark page never flashes light. Requirement: light and dark mode.
// Owner: integration.
import { pageColors } from "./theme-colors";

export type Theme = "light" | "dark";

export const defaultTheme: Theme = "light";

/** Where the journey store keeps its saved state on the phone (see src/state/journey-store.ts). */
export const journeyStorageKey = "gradxthon-journey";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/** Sets the look on the page: data-theme on <html> and the browser bar color. */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", pageColors[theme]);
}

/** Runs in <head> before the first paint: reads the saved look, always writes data-theme. */
export const themeScript = `(function(){var t=${JSON.stringify(defaultTheme)};try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(journeyStorageKey)})||"{}");var v=s&&s.state&&s.state.theme;if(v==="light"||v==="dark")t=v}catch(e){}document.documentElement.setAttribute("data-theme",t)})()`;
