// The web app manifest: lets a graduate install the journey on the home screen and open it
// full screen, like an app. A site has one manifest, read once at install time, so it speaks
// the default language (Arabic, right to left); the app itself then follows the language the
// graduate picks. Feature 30 (offline-ready installable web app).
// Owner: stream 4 (moments, sharing and offline).
import type { MetadataRoute } from "next";
import { getJourneyData } from "@/data";
import { defaultLanguage, directionOf } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { brandColor, pageColor } from "@/lib/theme-colors";

export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getJourneyData();
  return {
    id: "/",
    name: translate(defaultLanguage, "app.appNameWithClass", { batch: meta.batch }),
    short_name: translate(defaultLanguage, "app.appName"),
    description: translate(defaultLanguage, "app.appDescription"),
    lang: defaultLanguage,
    dir: directionOf(defaultLanguage),
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: pageColor,
    theme_color: brandColor,
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
