// What the opening says when the spot finds the graduate: on screen, on the stadium screens
// and out loud. With a known graduate (found by student ID) it names their exact row and
// seat; otherwise it greets them at their college's seats and says how to get the exact one.
// Feature 34. Owner: stream 8 (chapters and card objects).
import { displayName } from "@/components/shell/shell-text";
import type { College, Graduate, Profile } from "@/contracts/domain";
import type { ScreenMessage } from "@/three/stadium/screen-feed";
import type { SeatSpot } from "@/three/stadium/seat-layout";

export interface WelcomeWords {
  /** Who the spot found: their name, or "خريجة الدفعة 57" when they gave none. */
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
export function searchingLine(seatCount: number): string {
  return `يبحث الضوء عن مقعدك بين ${seatCount.toLocaleString("en-US")} من مقاعد الخريجين`;
}

export function welcomeWords(
  profile: Profile,
  graduate: Graduate | null,
  college: College | null,
  seat: SeatSpot,
  batch: number,
): WelcomeWords {
  const isWoman = profile.gender === "female";
  const collegeName = college?.name ?? "";
  const givenName = graduate?.name ?? profile.name;
  const name = givenName ?? displayName(profile, batch);
  const greeting = givenName ? `أهلًا يا ${givenName.split(" ")[0]}.` : "أهلًا بك.";

  if (graduate) {
    const place = `صف ${seat.row} · مقعد ${seat.number}`;
    const line = "هذا مقعدك ليلة التخرج";
    return {
      name,
      line,
      details: [place, collegeName],
      spoken: `${greeting} ${line}.`,
      screen: { title: "أهلًا بك في ليلتك", name, subtitle: place },
    };
  }

  const line = isWoman ? "هنا تجلس خريجات كليتك ليلة التخرج" : "هنا يجلس خريجو كليتك ليلة التخرج";
  return {
    name,
    line,
    details: [collegeName, "اكتب رقمك الجامعي لنجد مقعدك بالضبط"],
    spoken: `${greeting} ${line}.`,
    screen: { title: "أهلًا بك في ليلتك", name, subtitle: collegeName },
  };
}
