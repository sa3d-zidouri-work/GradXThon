// Words of congratulation at the top of the procession station: the graduate's name, their
// class, and a few lines for the night they pass the stage, in Arabic and English.
// Feature 14 (view). Owner: stream 6 (procession and figures).
"use client";

import type { StationPanelProps } from "@/contracts/scene";
import { CapIcon } from "@/components/shell/icons";
import { findCollege } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";

export function GraduationWishes({ profile, graduate }: StationPanelProps) {
  const data = useJourneyData();
  const t = useT();
  const isFemale = profile.gender === "female";
  const name = profile.name ?? graduate?.name;
  const college = findCollege(data, profile.collegeCode);

  return (
    <section
      aria-labelledby="graduation-wishes"
      className="relative flex flex-col gap-3 overflow-hidden rounded-3xl bg-turquoise p-6 text-white sm:p-8"
    >
      <CapIcon
        aria-hidden="true"
        className="pointer-events-none absolute -end-6 -top-8 size-44 text-white/10"
      />
      <p className="flex w-fit items-center gap-2 rounded-full bg-gold px-3 py-1 text-sm font-bold text-on-gold">
        <CapIcon className="size-4" />
        {t("procession.classOf", { batch: data.meta.batch })}
      </p>
      <h3 id="graduation-wishes" className="text-3xl leading-tight font-bold sm:text-4xl">
        {t("procession.congratulations", {
          name: name ? t("procession.congratulationsName", { name }) : "",
        })}
      </h3>
      <p className="max-w-xl text-lg leading-relaxed text-white/90">
        {t(isFemale ? "procession.wishesFemale" : "procession.wishesMale")}
      </p>
      <p className="font-semibold text-white">
        {t(isFemale ? "procession.proudFemale" : "procession.proudMale")}
        {college ? ` · ${college.name}` : ""}
      </p>
    </section>
  );
}
