// Who the opening is for: the graduate's chair (their exact seat when we know them, else the
// middle of their college's block) and the words that greet them. Read from the saved profile
// and the data, in the chosen language, so nothing about a graduate is written here.
// Feature 34. Owner: stream 8.
"use client";

import { useMemo } from "react";
import { findCollege, findGraduate } from "@/engine";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useLanguage } from "@/i18n/use-t";
import { useJourneyStore } from "@/state/journey-store";
import { seatForProfile, type SeatSpot } from "@/three/stadium/seat-layout";
import { searchingLine, welcomeWords, type WelcomeWords } from "./opening-words";

export interface OpeningGuest {
  seat: SeatSpot;
  collegeCode: string;
  words: WelcomeWords;
  searching: string;
}

/** The middle of the field, if a profile's block is missing from the seating data. */
const fieldMiddle = { blockId: "", row: 0, number: 0, x: 0, z: 0 };

export function useOpeningGuest(): OpeningGuest | null {
  const profile = useJourneyStore((state) => state.profile);
  const data = useJourneyData();
  const language = useLanguage();
  return useMemo(() => {
    if (!profile) return null;
    const { blocks } = data.seating;
    const graduate = findGraduate(data, profile);
    const college = findCollege(data, profile.collegeCode);
    const seat = seatForProfile(blocks, profile, graduate) ?? {
      ...fieldMiddle,
      collegeCode: profile.collegeCode,
    };
    const seatCount = blocks.reduce((total, block) => total + block.rows * block.seatsPerRow, 0);
    return {
      seat,
      collegeCode: profile.collegeCode,
      words: welcomeWords(profile, graduate, college, seat, data.meta.batch, language),
      searching: searchingLine(seatCount, language),
    };
  }, [profile, data, language]);
}
