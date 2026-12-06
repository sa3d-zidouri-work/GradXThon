// The persona switcher: become any of the 151 sample graduates from the organizers' data,
// grouped by college, or pick one at random. Feature 46 (persona switcher).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { getJourneyData } from "@/data";
import { profileFromGraduate } from "@/engine";
import { useJourneyStore } from "@/state/journey-store";

function anyOne<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function PersonaPicker() {
  const { graduates, colleges } = getJourneyData();
  const profile = useJourneyStore((state) => state.profile);
  const setProfile = useJourneyStore((state) => state.setProfile);

  const becomeGraduate = (graduateId: string) => {
    const graduate = graduates.find((candidate) => candidate.id === graduateId);
    if (graduate) setProfile(profileFromGraduate(graduate));
  };
  const becomeRandomGraduate = () => {
    becomeGraduate(anyOne(graduates).id);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm">
        جرّب الرحلة بعين أي خريج أو خريجة ({graduates.length})
        <select
          className="rounded border border-line bg-night p-2 text-base"
          value={profile?.graduateId ?? ""}
          onChange={(event) => becomeGraduate(event.target.value)}
        >
          <option value="" disabled>
            اختر من بيانات المنظمين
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
      <button className="self-start text-sm text-gold underline" onClick={becomeRandomGraduate}>
        اختر لي خريجًا عشوائيًا
      </button>
    </div>
  );
}
