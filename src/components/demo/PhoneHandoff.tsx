// Demo mode's phone step (organizers' pitch order, step 5): a big QR code that opens this same
// journey on a judge's phone, on the same day, station and language, so the phone demo starts
// where the laptop is. Owner: integration (demo); the link and QR come from stream 4.
"use client";

import { journeyLinkQuery } from "@/components/share/share-link";
import { useQrImage } from "@/components/share/use-qr-image";
import { useLanguage, useT } from "@/i18n/use-t";
import { brandColor } from "@/lib/theme-colors";
import { useJourneyStore } from "@/state/journey-store";
import { useDemoScreen } from "./demo-screens";
import { DemoOverlay } from "./DemoOverlay";
import { useStartAtFirstStation } from "./use-start-at-first-station";

export function PhoneHandoff() {
  const t = useT();
  const language = useLanguage();
  const close = useDemoScreen((state) => state.close);
  const journey = useJourneyStore();
  const sample = useStartAtFirstStation();
  // Before anyone entered, the phone opens on the sample graduate's station 1.
  const profile = journey.profile ?? null;
  const query = profile
    ? journeyLinkQuery({
        profile,
        simulatedNow: journey.simulatedNow ?? undefined,
        stationId: journey.selectedStationId ?? undefined,
        language,
      })
    : "";
  const qrImage = useQrImage(`/?${query}`, brandColor, "#ffffff");
  const name = profile?.name ?? sample.name ?? "";

  return (
    <DemoOverlay label={t("demo.phoneTitle")} onClose={close}>
      <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:text-start">
        <div className="shrink-0 rounded-3xl bg-white p-4 shadow-xl">
          {profile && qrImage ? (
            // A generated data URL; next/image would add nothing here.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrImage} alt={t("demo.phoneQrAlt")} className="size-64 sm:size-80" />
          ) : (
            <button
              type="button"
              onClick={sample.enter}
              className="flex size-64 items-center justify-center rounded-2xl bg-brand p-6 text-lg font-bold text-on-brand sm:size-80"
            >
              {sample.name && t("demo.startAsGraduate", { name: sample.name })}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-4xl font-bold text-brand sm:text-5xl">{t("demo.phoneTitle")}</h2>
          <p className="text-xl leading-relaxed">{t("demo.phoneText", { name })}</p>
          <p className="text-ink-quiet">{t("demo.phoneNote")}</p>
        </div>
      </div>
    </DemoOverlay>
  );
}
