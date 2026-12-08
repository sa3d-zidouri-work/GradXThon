// The persona switcher: become any of the 151 sample graduates from the organizers' data,
// grouped by college, or pick one at random, in Arabic and English. Feature 46 (persona
// switcher).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { profileFromGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { randomGraduateProfile } from "./random-graduate";

export function PersonaPicker() {
  const data = useJourneyData();
  const { graduates, colleges } = data;
  const t = useT();
  const profile = useJourneyStore((state) => state.profile);
  const setProfile = useJourneyStore((state) => state.setProfile);

  const becomeGraduate = (graduateId: string) => {
    const graduate = graduates.find((candidate) => candidate.id === graduateId);
    if (graduate) setProfile(profileFromGraduate(graduate));
  };
  const becomeRandomGraduate = () => setProfile(randomGraduateProfile(data));

  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm">
        {t("moments.personaLabel", { count: graduates.length })}
        <select
          className="rounded border border-line bg-page p-2 text-base"
          value={profile?.graduateId ?? ""}
          onChange={(event) => becomeGraduate(event.target.value)}
        >
          <option value="" disabled>
            {t("moments.personaPlaceholder")}
          </option>
          {colleges.map((college) => (
            <optgroup key={college.code} label={college.name}>
              {graduates
                .filter((graduate) => graduate.collegeCode === college.code)
                .map((graduate) => (
                  <option key={graduate.id} value={graduate.id}>
                    {graduate.name} · {graduate.major}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <button className="self-start text-sm text-brand underline" onClick={becomeRandomGraduate}>
        {t("moments.personaRandom")}
      </button>
    </div>
  );
}
