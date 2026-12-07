// What the opening says when the spot finds the graduate: on screen, on the stadium screens
// and out loud, in Arabic or English (Arabic by default). With a known graduate (found by
// student ID) it names their exact row and seat; otherwise it greets them at their college's
// seats and says how to get the exact one. Feature 34. Owner: stream 8 (chapters and card
// objects).
import { displayName } from "@/components/shell/shell-text";
import type { College, Graduate, Profile } from "@/contracts/domain";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate, type MessageValues } from "@/i18n/translate";
import type { ScreenMessage } from "@/three/stadium/screen-feed";
import type { SeatSpot } from "@/three/stadium/seat-layout";

export interface WelcomeWords {
  /** Who the spot found: their name, or "Class 57 graduate" when they gave none. */
  name: string;
  /** The line under the name. */
  line: string;
  /** Small facts under the line: row and seat, college. */
  details: string[];
  /** What the voice says. */
  spoken: string;
  /** What the stadium screens show. */
  screen: ScreenMessage;
}

/** The words while the spot is still looking. */
export function searchingLine(seatCount: number, language: Language = defaultLanguage): string {
  return translate(language, "chapters.searching", { count: seatCount.toLocaleString("en-US") });
}

export function welcomeWords(
  profile: Profile,
  graduate: Graduate | null,
  college: College | null,
  seat: SeatSpot,
  batch: number,
  language: Language = defaultLanguage,
): WelcomeWords {
  const say = (key: MessageKey, values?: MessageValues) => translate(language, key, values);
  const isWoman = profile.gender === "female";
  const collegeName = college?.name ?? "";
  const givenName = graduate?.name ?? profile.name;
  const name = givenName ?? displayName(profile, batch, language);
  const greeting = givenName
    ? say("chapters.greetingNamed", { name: givenName.split(" ")[0] })
    : say("chapters.greeting");
  const screenTitle = say("chapters.screenWelcome");

  if (graduate) {
    const place = say("chapters.seatPlace", { row: seat.row, number: seat.number });
    const line = say("chapters.yourSeatTonight");
    return {
      name,
      line,
      details: [place, collegeName],
      spoken: `${greeting} ${line}.`,
      screen: { title: screenTitle, name, subtitle: place },
    };
  }

  const line = say(isWoman ? "chapters.collegeSeatsWomen" : "chapters.collegeSeatsMen");
  return {
    name,
    line,
    details: [collegeName, say("chapters.enterStudentId")],
    spoken: `${greeting} ${line}.`,
    screen: { title: screenTitle, name, subtitle: collegeName },
  };
}
