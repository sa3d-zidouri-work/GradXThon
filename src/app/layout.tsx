// The page frame: Arabic, right to left, sized for phones, tablets and desktops.
// Requirement: Arabic site on all devices. Owner: integration.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "رحلة الخريج | الدفعة 57",
  description: "دليلك خطوة بخطوة من تأكيد التخرج حتى ليلة الحفل وما بعدها.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1020",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
