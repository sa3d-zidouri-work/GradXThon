// Demo mode's closing screen (organizers' pitch order, step 6): six things no instruction file
// can do, then how it is built in one picture. Each feature is live in the app; the texts are
// in Arabic and English. Owner: integration (demo).
"use client";

import { useT } from "@/i18n/use-t";
import type { MessageKey } from "@/i18n/messages";
import { BuiltDiagram } from "./BuiltDiagram";
import { useDemoScreen } from "./demo-screens";
import { DemoOverlay } from "./DemoOverlay";

const features: { title: MessageKey; text: MessageKey }[] = [
  { title: "demo.featureSeatTitle", text: "demo.featureSeatText" },
  { title: "demo.featureMarchTitle", text: "demo.featureMarchText" },
  { title: "demo.featureNightTitle", text: "demo.featureNightText" },
  { title: "demo.featureGownTitle", text: "demo.featureGownText" },
  { title: "demo.featureFamilyTitle", text: "demo.featureFamilyText" },
  { title: "demo.featurePhotosTitle", text: "demo.featurePhotosText" },
];

export function WhatMakesUsDifferent() {
  const t = useT();
  const close = useDemoScreen((state) => state.close);

  return (
    <DemoOverlay label={t("demo.uniqueTitle")} onClose={close}>
      <h2 className="text-4xl font-bold text-brand sm:text-5xl">{t("demo.uniqueTitle")}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <li
            key={feature.title}
            className="flex flex-col gap-1 rounded-2xl border border-line bg-card p-4"
          >
            <span className="flex items-center gap-2 font-bold">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-gold" />
              {t(feature.title)}
            </span>
            <span className="text-sm leading-relaxed text-ink-quiet">{t(feature.text)}</span>
          </li>
        ))}
      </ul>
      <BuiltDiagram />
    </DemoOverlay>
  );
}
