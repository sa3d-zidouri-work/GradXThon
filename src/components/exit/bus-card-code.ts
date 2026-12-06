// The text inside a bus card's code: class, graduate, line and stop, so a driver's scanner
// can tell which line and stop the card belongs to. Feature 20.
// Owner: stream 7 (campus, buses and exit).
import type { Profile } from "@/contracts/domain";
import type { YourBus } from "./your-bus";

export function busCardCode(batch: number, profile: Profile, bus: YourBus): string {
  const holder = profile.graduateId ?? `${profile.collegeCode}-${profile.gender}`;
  return [`C${batch}`, holder, bus.line.id, bus.pickup.id].join("|");
}
