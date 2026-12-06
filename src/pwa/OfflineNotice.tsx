// A small notice while the phone is offline: the journey keeps working from the saved copy.
// Feature 30 (offline-ready installable web app). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useOnline } from "./use-online";

export function OfflineNotice() {
  const isOnline = useOnline();
  if (isOnline) return null;
  return (
    <p
      role="status"
      className="fixed inset-x-0 top-0 z-50 mx-auto w-fit max-w-[92vw] rounded-b-lg border border-t-0 border-line bg-night-raised px-4 py-2 text-center text-sm shadow-lg"
    >
      أنت الآن دون اتصال، ورحلتك محفوظة على جهازك وتعمل كما هي.
    </p>
  );
}
