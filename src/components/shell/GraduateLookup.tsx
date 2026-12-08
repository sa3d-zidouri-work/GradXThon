// "Type your student ID and we fill in the rest": finds the graduate in the data and hands
// their record back, the way the real portal would after sign-in. In Arabic and English.
// Feature 1 (ask once). Owner: stream 3 (app shell and cards).
"use client";

import { useState } from "react";
import type { Graduate } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import { CheckIcon } from "./icons";

interface GraduateLookupProps {
  graduates: Graduate[];
  onFound: (graduate: Graduate) => void;
}

function findByStudentId(graduates: Graduate[], typed: string): Graduate | null {
  const studentId = typed.trim().toLowerCase();
  if (!studentId) return null;
  return graduates.find((graduate) => graduate.studentId.toLowerCase() === studentId) ?? null;
}

export function GraduateLookup({ graduates, onFound }: GraduateLookupProps) {
  const [typed, setTyped] = useState("");
  const t = useT();
  // The ID is typed left to right, but lines up with the side the form reads from.
  const idAlign = useLanguage() === "ar" ? "text-right" : "text-left";
  const found = findByStudentId(graduates, typed);
  const example = graduates[0]?.studentId;

  function handleChange(value: string) {
    setTyped(value);
    const graduate = findByStudentId(graduates, value);
    if (graduate) onFound(graduate);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="student-id" className="text-sm font-medium text-ink-quiet">
        {t("shell.studentId")} <span className="font-normal">{t("shell.studentIdHint")}</span>
      </label>
      <input
        id="student-id"
        dir="ltr"
        autoComplete="off"
        spellCheck={false}
        value={typed}
        onChange={(event) => handleChange(event.target.value)}
        placeholder={example}
        className={`h-12 rounded-2xl border border-line bg-page px-4 ${idAlign} tracking-wide placeholder:text-ink-quiet/50 focus:border-brand focus:outline-none`}
      />
      <p aria-live="polite" className="min-h-5 text-sm">
        {found && (
          <span className="flex items-center gap-1.5 text-green">
            <CheckIcon className="size-4" />
            {t("shell.studentFound", { name: found.name })}
          </span>
        )}
        {!found && typed.trim().length >= 6 && (
          <span className="text-ink-quiet">{t("shell.studentNotFound")}</span>
        )}
      </p>
    </div>
  );
}
