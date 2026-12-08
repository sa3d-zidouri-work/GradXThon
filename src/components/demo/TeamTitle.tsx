// Demo mode's opening screen (organizers' pitch order, step 1): the hackathon, the team and the
// idea in one line, then the button that enters the journey at station 1 (step 2) and a link
// to the full judge tour. The team names are as the team registered them.
// Owner: integration (demo).
"use client";

import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { useDemoScreen } from "./demo-screens";
import { DemoOverlay } from "./DemoOverlay";
import { useStartAtFirstStation } from "./use-start-at-first-station";

const memberKeys = ["demo.member1", "demo.member2", "demo.member3", "demo.member4"] as const;

export function TeamTitle() {
  const t = useT();
  const data = useJourneyData();
  const close = useDemoScreen((state) => state.close);
  const start = useStartAtFirstStation();
  const openTour = () => {
    close();
    useJourneyStore.getState().openSheet("tour");
  };

  return (
    <DemoOverlay label={t("demo.ideaTitle")} onClose={close}>
      <p className="text-sm font-medium text-ink-quiet">{t("demo.kicker")}</p>
      <div className="flex flex-col gap-4">
        <h2 className="text-4xl font-bold text-brand sm:text-6xl">{t("demo.ideaTitle")}</h2>
        <p className="max-w-3xl text-lg leading-relaxed sm:text-2xl">
          {t("demo.ideaLine", { count: data.stations.length })}
        </p>
      </div>
      <section aria-labelledby="demo-team" className="flex flex-col gap-3">
        <h3 id="demo-team" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-sm font-bold text-ink-quiet">{t("demo.teamLabel")}</span>
          <span className="text-2xl font-bold sm:text-3xl">{t("demo.teamName")}</span>
        </h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {memberKeys.map((key) => (
            <li key={key} className="rounded-2xl border border-line bg-card px-4 py-3 font-bold">
              {t(key)}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        {start.name && (
          <button
            type="button"
            onClick={start.enter}
            className="rounded-full bg-brand px-6 py-3 text-lg font-bold text-on-brand shadow-lg"
          >
            {t("demo.startAsGraduate", { name: start.name })}
          </button>
        )}
        <button
          type="button"
          onClick={openTour}
          className="rounded-full border border-line px-5 py-3 text-ink hover:border-brand"
        >
          {t("demo.watchTour")}
        </button>
      </div>
    </DemoOverlay>
  );
}
