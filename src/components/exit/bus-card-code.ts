// What a bus card says about its holder: their name, and the text inside the card's code
// (class, graduate, line and stop) so a driver's scanner can tell which line and stop the card
// belongs to. The holder's name, when it is not known, reads in Arabic or English. Feature 20.
// Owner: stream 7 (campus, buses and exit).
import type { Graduate, Profile } from "@/contracts/domain";
import type { Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import type { YourBus } from "./your-bus";

export function busCardCode(batch: number, profile: Profile, bus: YourBus): string {
  const holder = profile.graduateId ?? `${profile.collegeCode}-${profile.gender}`;
  return [`C${batch}`, holder, bus.line.id, bus.pickup.id].join("|");
}

const holderWords = { male: "exit.holderMale", female: "exit.holderFemale" } as const;

export function cardHolderName(
  language: Language,
  batch: number,
  profile: Profile,
  graduate: Graduate | null,
) {
  return (
    graduate?.name ?? profile.name ?? translate(language, holderWords[profile.gender], { batch })
  );
}
