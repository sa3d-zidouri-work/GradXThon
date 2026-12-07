// The start screen: gender, college and degree, asked once and saved on the phone, or filled
// in from the student ID. Features 1 and 7. Owner: stream 3 (app shell and cards).
"use client";

import { useState, type FormEvent } from "react";
import type { Degree, Gender, Graduate } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { useJourneyStore } from "@/state/journey-store";
import { ChoiceGroup, type Choice } from "./ChoiceGroup";
import { EasyReadToggle } from "./EasyReadToggle";
import { GraduateLookup } from "./GraduateLookup";
import { ArrowEndIcon } from "./icons";
import { OnboardingHero } from "./OnboardingHero";
import { degreeLabels, genderLabels } from "./shell-text";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

const genderChoices: Choice<Gender>[] = [
  { value: "male", label: genderLabels.male },
  { value: "female", label: genderLabels.female },
];

const degreeChoices = Object.entries(degreeLabels).map(([value, label]) => ({
  value: value as Degree,
  label,
}));

export function Onboarding({ now }: { now: number }) {
  const data = getJourneyData();
  const setProfile = useJourneyStore((state) => state.setProfile);
  const [gender, setGender] = useState<Gender>("male");
  const [collegeCode, setCollegeCode] = useState(data.colleges[0].code);
  const [degree, setDegree] = useState<Degree>("bachelor");
  const [name, setName] = useState("");
  const [graduateId, setGraduateId] = useState<string | undefined>(undefined);

  const collegeChoices: Choice<string>[] = data.colleges.map((college) => ({
    value: college.code,
    label: college.name,
    color: college.color,
  }));

  function fillFromGraduate(graduate: Graduate) {
    setGender(graduate.gender);
    setCollegeCode(graduate.collegeCode);
    setDegree(graduate.degree);
    setName(graduate.name);
    setGraduateId(graduate.id);
  }

  /** Changing an answer by hand means the profile is no longer that graduate's record. */
  function answeredByHand<Value>(update: (value: Value) => void) {
    return (value: Value) => {
      update(value);
      setGraduateId(undefined);
    };
  }

  function start(event: FormEvent) {
    event.preventDefault();
    setProfile({ gender, collegeCode, degree, name: name.trim() || undefined, graduateId });
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl grid-cols-[minmax(0,1fr)] content-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
      <div className="flex flex-col gap-6">
        <div className="flex justify-end gap-1.5 lg:hidden">
          <LanguageToggle />
          <ThemeToggle />
          <EasyReadToggle />
        </div>
        <OnboardingHero data={data} now={now} gender={gender} />
      </div>

      <form
        onSubmit={start}
        className="flex animate-rise flex-col gap-6 rounded-3xl border border-line bg-card p-5 shadow-xl shadow-brand-deep/10 [animation-delay:240ms] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">ثلاثة أسئلة، مرة واحدة فقط</h2>
            <p className="mt-1 text-sm text-ink-quiet">نحفظ إجاباتك على جهازك، ولا نسألك مجددًا.</p>
          </div>
          <div className="hidden gap-1.5 lg:flex">
            <LanguageToggle />
            <ThemeToggle />
            <EasyReadToggle />
          </div>
        </div>

        <GraduateLookup graduates={data.graduates} onFound={fillFromGraduate} />

        <ChoiceGroup
          legend="أنا"
          name="gender"
          choices={genderChoices}
          value={gender}
          onChange={answeredByHand(setGender)}
          columns="grid-cols-2"
        />
        <ChoiceGroup
          legend="كليتي"
          name="college"
          choices={collegeChoices}
          value={collegeCode}
          onChange={answeredByHand(setCollegeCode)}
          columns="grid-cols-1 sm:grid-cols-2"
        />
        <ChoiceGroup
          legend="درجتي"
          name="degree"
          choices={degreeChoices}
          value={degree}
          onChange={answeredByHand(setDegree)}
          columns="grid-cols-3"
          compact
        />

        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-quiet">
          اسمي <span className="sr-only">(اختياري)</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="اختياري، ليظهر على كل محطة"
            className="h-12 rounded-2xl border border-line bg-page px-4 text-base text-ink placeholder:text-ink-quiet/50 focus:border-brand focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="group flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand text-lg font-bold text-on-brand shadow-lg shadow-brand/20 transition hover:brightness-105 active:scale-[0.98]"
        >
          ابدأ رحلتي
          <ArrowEndIcon className="size-5 transition-transform group-hover:-translate-x-1" />
        </button>
      </form>
    </main>
  );
}
