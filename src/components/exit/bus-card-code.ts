// What a bus card says about its holder: their name, and the text inside the card's code
// (class, graduate, line and stop) so a driver's scanner can tell which line and stop the card
// belongs to. Feature 20.
// Owner: stream 7 (campus, buses and exit).
import type { Graduate, Profile } from "@/contracts/domain";
import type { YourBus } from "./your-bus";

export function busCardCode(batch: number, profile: Profile, bus: YourBus): string {
  const holder = profile.graduateId ?? `${profile.collegeCode}-${profile.gender}`;
  return [`C${batch}`, holder, bus.line.id, bus.pickup.id].join("|");
}

const graduateWord = { male: "خريج", female: "خريجة" } as const;

export function cardHolderName(batch: number, profile: Profile, graduate: Graduate | null) {
  return graduate?.name ?? profile.name ?? `${graduateWord[profile.gender]} الدفعة ${batch}`;
}
