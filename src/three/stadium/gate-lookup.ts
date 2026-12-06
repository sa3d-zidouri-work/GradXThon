// Finds the gate number behind the gate text on a graduate's record, e.g.
// "البوابة الشرقية (3)" -> 3, by matching the gate names in stations.json.
// Features 9 and 11. Owner: stream 5 (3D stadium and world).
import type { JourneyMeta } from "@/contracts/domain";

export function gateIdFor(
  gates: JourneyMeta["gates"],
  gateText: string | undefined,
): number | undefined {
  if (!gateText) return undefined;
  return gates.find((gate) => gateText.startsWith(gate.name))?.id;
}
