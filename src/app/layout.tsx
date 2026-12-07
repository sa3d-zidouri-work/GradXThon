// The page frame: Arabic and right to left by default, or English and left to right, in a
// light or dark look, sized for phones, tablets and desktops, with offline mode switched on.
// A head script applies the saved language and look before the first paint.
// Requirement: Arabic and English site on all devices, light and dark mode. Owner: integration.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PageSettingsSync } from "@/components/settings/PageSettingsSync";
import { getJourneyData } from "@/data";
import { brandColor } from "@/lib/theme-colors";
import { ServiceWorkerRegistration } from "@/pwa/ServiceWorkerRegistration";
import { pageSettingsScript } from "@/theme/page-settings-script";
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
  themeColor: brandColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pageSettingsScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <PageSettingsSync />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
