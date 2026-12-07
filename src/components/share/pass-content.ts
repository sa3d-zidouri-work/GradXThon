// What the graduation pass says: the graduate's name, college and degree, the ceremony date
// and time, their gate and seat when we know them (else their college's seats), and the
// family link its QR code opens. Built from the data, so nothing is written here twice.
// Plain TypeScript, unit tested. Feature 26 (story card), as a pass to show and share.
// Owner: stream 4 (moments, sharing and offline).
import { blockLabel } from "@/components/stadium/seat-labels";
import { degreeLabels, displayName } from "@/components/shell/shell-text";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { findCollege } from "@/engine";
import { formatInZone } from "@/lib/time-zone";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { journeyLinkQuery } from "./share-link";

export interface PassField {
  label: string;
  value: string;
}

export interface PassContent {
  batchLabel: string;
  name: string;
  collegeName: string;
  collegeColor: string;
  degree: string;
  fields: PassField[];
  /** The query of the family page link, for the QR code. */
  familyQuery: string;
  /** True when the seat is a placeholder the organizers have not confirmed. */
  isEstimate: boolean;
}

export function passContent(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): PassContent {
  const { meta } = data;
  const college = findCollege(data, profile.collegeCode);
  const at = (options: Intl.DateTimeFormatOptions) =>
    formatInZone(meta.ceremonyStartsAt, meta.timeZone, options);
  const fields: PassField[] = [
    { label: "الحفل", value: at({ weekday: "long", day: "numeric", month: "long" }) },
    { label: "الوقت", value: at({ timeStyle: "short" }) },
  ];

  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const block = data.seating.blocks.find((candidate) => candidate.id === seat?.blockId);
  if (graduate && seat) {
    fields.push({ label: "البوابة", value: graduate.stadiumGate });
    fields.push({ label: "مقعدك", value: `صف ${seat.row} · مقعد ${seat.number}` });
  } else if (block) {
    fields.push({ label: "مكانك", value: blockLabel(block, data.colleges) });
  }

  return {
    batchLabel: `الدفعة ${meta.batch}`,
    name: graduate?.name ?? displayName(profile, meta.batch),
    collegeName: college?.name ?? "",
    collegeColor: college?.color ?? "#2a3354",
    degree: degreeLabels[profile.degree],
    fields,
    familyQuery: journeyLinkQuery({ profile }),
    isEstimate: data.seating.estimate,
  };
}
