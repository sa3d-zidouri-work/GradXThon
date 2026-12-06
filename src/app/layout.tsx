// The page frame: Arabic, right to left, sized for phones, tablets and desktops, with
// offline mode switched on. Requirement: Arabic site on all devices. Owner: integration.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getJourneyData } from "@/data";
import { nightColor } from "@/lib/theme-colors";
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
  themeColor: nightColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">
        {children}
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
