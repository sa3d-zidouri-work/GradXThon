// The web app manifest: lets a graduate install the journey on the home screen and open it
// full screen, like an app. Feature 30 (offline-ready installable web app).
// Owner: stream 4 (moments, sharing and offline).
import type { MetadataRoute } from "next";
import { getJourneyData } from "@/data";

/** Matches --night in globals.css, so the splash screen and the app share one color. */
const nightColor = "#0b1020";

export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getJourneyData();
  return {
    id: "/",
    name: `رحلة الخريج | الدفعة ${meta.batch}`,
    short_name: "رحلة الخريج",
    description: "دليلك خطوة بخطوة من تأكيد التخرج حتى ليلة الحفل وما بعدها، ويعمل دون اتصال.",
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: nightColor,
    theme_color: nightColor,
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
