// "Install the app" for the share menu: the browser's install offer on Android and desktop
// Chrome, and the two steps to follow on an iPhone. Hidden once the app runs installed.
// Feature 30 (offline-ready installable web app). Owner: stream 4 (moments, sharing and offline).
"use client";

import { useSyncExternalStore } from "react";
import { useT } from "@/i18n/use-t";
import { isIosSafari, isRunningInstalled, showInstallOffer, useCanInstall } from "./install-prompt";

type InstallWay = "installed" | "ios-steps" | "other";

const neverChanges = () => () => {};

function detectInstallWay(): InstallWay {
  if (isRunningInstalled()) return "installed";
  return isIosSafari() ? "ios-steps" : "other";
}

export function InstallAppButton() {
  const canInstall = useCanInstall();
  const t = useT();
  const installWay = useSyncExternalStore(neverChanges, detectInstallWay, () => "installed");

  if (installWay === "installed") return null;
  if (canInstall) {
    return (
      <button
        className="rounded border border-brand px-3 py-2 text-brand"
        onClick={() => showInstallOffer()}
      >
        {t("pwa.install")}
      </button>
    );
  }
  if (installWay === "ios-steps") {
    return <p className="text-sm text-ink-quiet">{t("pwa.iosSteps")}</p>;
  }
  return null;
}
