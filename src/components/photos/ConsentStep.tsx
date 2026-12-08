// The opt-in before any face is read: what happens to the selfie, in three plain lines, and
// one button to agree. Nothing runs until the graduate agrees. Feature: find all your photos
// (privacy by design). Owner: stream 11 (find my photos).
"use client";

import { CheckIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";

const consentPoints = [
  "photos.consentOnDevice",
  "photos.consentNotKept",
  "photos.consentNoGuests",
] as const;

interface ConsentStepProps {
  albumNote: string | null;
  onAgree: () => void;
}

export function ConsentStep({ albumNote, onAgree }: ConsentStepProps) {
  const t = useT();
  return (
    <section
      aria-labelledby="consent-title"
      className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm"
    >
      <h2 id="consent-title" className="text-lg font-bold text-brand">
        {t("photos.consentTitle")}
      </h2>
      <ul className="flex flex-col gap-3">
        {consentPoints.map((point) => (
          <li key={point} className="flex items-start gap-3">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-green-soft text-green">
              <CheckIcon className="size-4" />
            </span>
            <span className="leading-relaxed">{t(point)}</span>
          </li>
        ))}
      </ul>
      {albumNote && (
        <p className="rounded-2xl bg-subtle px-4 py-3 text-sm text-ink-quiet">{albumNote}</p>
      )}
      <button
        type="button"
        onClick={onAgree}
        className="h-13 rounded-2xl bg-brand px-6 text-lg font-bold text-on-brand shadow-lg shadow-brand/20 transition active:scale-[0.98]"
      >
        {t("photos.consentAgree")}
      </button>
    </section>
  );
}
