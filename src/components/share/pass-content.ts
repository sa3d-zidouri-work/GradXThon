// What the graduation pass says: the graduate's name, college and degree, the ceremony date
// and time, their gate and seat when we know them (else their college's seats), and the
// family link its QR code opens, in the chosen language. Built from the data, so nothing is
// written here twice. Plain TypeScript, unit tested. Feature 26 (story card), as a pass to
// show and share. Owner: stream 4 (moments, sharing and offline).
import type { Degree, Graduate, JourneyData, Profile } from "@/contracts/domain";
import { findCollege } from "@/engine";
import { defaultLanguage, type Language } from "@/i18n/language";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/translate";
import { formatInZone } from "@/lib/time-zone";
import { type SeatBlock, seatForProfile } from "@/three/stadium/seat-layout";
import { journeyLinkQuery } from "./share-link";
import { zoneLocale } from "./zone-locale";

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

const degreeKeys: Record<Degree, MessageKey> = {
  bachelor: "share.degreeBachelor",
  master: "share.degreeMaster",
  phd: "share.degreePhd",
};

/** "College · Men graduates · Bachelor's": whose seats a block holds. */
function blockName(block: SeatBlock, data: JourneyData, language: Language): string {
  const college = findCollege(data, block.collegeCode);
  return [
    college?.name ?? block.collegeCode,
    translate(language, block.group === "men" ? "share.blockMen" : "share.blockWomen"),
    translate(
      language,
      block.degreeGroup === "bachelor" ? "share.degreeBachelor" : "share.blockPostgraduate",
    ),
  ].join(" · ");
}

export function passContent(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  language: Language = defaultLanguage,
): PassContent {
  const { meta } = data;
  const { batch } = meta;
  const text = (key: MessageKey, values?: Record<string, string | number>) =>
    translate(language, key, values);
  const college = findCollege(data, profile.collegeCode);
  const at = (options: Intl.DateTimeFormatOptions) =>
    formatInZone(meta.ceremonyStartsAt, meta.timeZone, options, zoneLocale(language));
  const fields: PassField[] = [
    {
      label: text("share.fieldCeremony"),
      value: at({ weekday: "long", day: "numeric", month: "long" }),
    },
    { label: text("share.fieldTime"), value: at({ timeStyle: "short" }) },
  ];

  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const block = data.seating.blocks.find((candidate) => candidate.id === seat?.blockId);
  if (graduate && seat) {
    fields.push({ label: text("share.fieldGate"), value: graduate.stadiumGate });
    fields.push({
      label: text("share.fieldSeat"),
      value: text("share.seatValue", { row: seat.row, number: seat.number }),
    });
  } else if (block) {
    fields.push({ label: text("share.fieldPlace"), value: blockName(block, data, language) });
  }
  const graduateOfClass =
    profile.gender === "female" ? "share.graduateOfClassFemale" : "share.graduateOfClassMale";

  return {
    batchLabel: text("share.classLabel", { batch }),
    name: graduate?.name ?? profile.name ?? text(graduateOfClass, { batch }),
    collegeName: college?.name ?? "",
    collegeColor: college?.color ?? "#2a3354",
    degree: text(degreeKeys[profile.degree]),
    fields,
    familyQuery: journeyLinkQuery({ profile, language }),
    isEstimate: data.seating.estimate,
  };
}
