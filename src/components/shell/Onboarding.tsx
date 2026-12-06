// The start screen: gender, college and degree, asked once and saved on the phone.
// Features 1 and 7. Owner: stream 3 (app shell and cards).
"use client";

import { useState } from "react";
import type { Degree, Gender } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { useJourneyStore } from "@/state/journey-store";

const degreeLabels: Record<Degree, string> = {
  bachelor: "بكالوريوس",
  master: "ماجستير",
  phd: "دكتوراه",
};

export function Onboarding() {
  const data = getJourneyData();
  const setProfile = useJourneyStore((state) => state.setProfile);
  const [gender, setGender] = useState<Gender>("male");
  const [collegeCode, setCollegeCode] = useState(data.colleges[0].code);
  const [degree, setDegree] = useState<Degree>("bachelor");
  const [name, setName] = useState("");

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">رحلة الخريج، الدفعة {data.meta.batch}</h1>
      <p className="text-text-quiet">ثلاثة أسئلة مرة واحدة، ثم نريك ما يخصك فقط.</p>
      <label className="flex flex-col gap-1">
        الاسم (اختياري)
        <input
          className="rounded border border-line bg-night-raised p-2"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1">
        أنا
        <select
          className="rounded border border-line bg-night-raised p-2"
          value={gender}
          onChange={(event) => setGender(event.target.value as Gender)}
        >
          <option value="male">خريج</option>
          <option value="female">خريجة</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        الكلية
        <select
          className="rounded border border-line bg-night-raised p-2"
          value={collegeCode}
          onChange={(event) => setCollegeCode(event.target.value)}
        >
          {data.colleges.map((college) => (
            <option key={college.code} value={college.code}>
              {college.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        الدرجة
        <select
          className="rounded border border-line bg-night-raised p-2"
          value={degree}
          onChange={(event) => setDegree(event.target.value as Degree)}
        >
          {Object.entries(degreeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        className="rounded bg-gold p-3 font-bold text-night"
        onClick={() => setProfile({ gender, collegeCode, degree, name: name.trim() || undefined })}
      >
        ابدأ رحلتي
      </button>
    </main>
  );
}
