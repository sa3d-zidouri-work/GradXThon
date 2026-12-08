// The page frame: Arabic, right to left, sized for phones, tablets and desktops, with
// offline mode switched on. A head script applies the saved light or dark look before the first
// paint, and another the saved language and direction. Requirement: Arabic site on all devices,
// in Arabic and English; light and dark mode. Owner: integration.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getJourneyData } from "@/data";
import { languageScript } from "@/i18n/language-script";
import { LanguageSync } from "@/i18n/LanguageSync";
import { defaultTheme, themeScript } from "@/lib/theme";
import { pageColor } from "@/lib/theme-colors";
import { ServiceWorkerRegistration } from "@/pwa/ServiceWorkerRegistration";
import "./globals.css";

const { meta } = getJourneyData();

export const metadata: Metadata = {
  title: `رحلة الخريج | الدفعة ${meta.batch}`,
  description: "دليلك خطوة بخطوة من تأكيد التخرج حتى ليلة الحفل وما بعدها.",
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: pageColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head scripts swap data-theme, lang and dir for the saved choices before React loads, so React must
    // not flag the difference.
    <html
      lang="ar"
      dir="rtl"
      data-theme={defaultTheme}
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <ServiceWorkerRegistration />
        <LanguageSync />
      </body>
    </html>
  );
}
