// What the blueprint shows for each station: where the camera rests and what lights up (your
// lot, your bus line, your walk, your seat, the stage and the march). The station pictures
// and the night film both read it. The campus stations reuse the campus scene's own plan, so
// the picture and the 3D view always agree. Pins are named in Arabic or English.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { lotLabel } from "@/components/exit/lot-label";
import { findYourLot } from "@/components/exit/your-lot";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { getCampusView } from "@/three/campus/campus-view";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { frameGround, type BlueprintCamera } from "./blueprint-camera";
import { centerOf } from "./blueprint-shapes";

export interface BlueprintPin {
  at: GroundPoint;
  name: string;
}

export interface BlueprintFocus {
  camera: BlueprintCamera;
  lotId: string | null;
  /** Lots of this parking category carry a full label; the rest only their number. */
  lotCategoryId: string | null;
  lineId: string | null;
  paths: GroundPoint[][];
  pins: BlueprintPin[];
  blockId: string | null;
  /** Your seat on the ground, for the light pillar in the 3D miniature. */
  seat: GroundPoint | null;
  showsMarch: boolean;
  showsStage: boolean;
}

/** How far each station's drawing leans back, in degrees. Labels stay level: no turn. */
const tilts: Record<string, number> = {
  rehearsal: 38,
  parking: 26,
  buses: 30,
  gate: 34,
  seating: 44,
  procession: 48,
  after: 32,
};
const usualTilt = 32;

const none = {
  lotId: null,
  lotCategoryId: null,
  lineId: null,
  paths: [],
  pins: [],
  blockId: null,
  seat: null,
  showsMarch: false,
  showsStage: false,
};

function fieldCorners(data: JourneyData): GroundPoint[] {
  const { length, width } = data.seating.field;
  return [
    [-length / 2, -width / 2],
    [length / 2, width / 2],
  ];
}

function stageCorners(data: JourneyData): GroundPoint[] {
  const { center, width, depth } = data.seating.stage;
  // The stage's long side runs north-south along the field's west end.
  return [
    [center[0] - depth / 2, center[1] - width / 2],
    [center[0] + depth / 2, center[1] + width / 2],
  ];
}

function parkingFocus(
  data: JourneyData,
  profile: Profile,
  tilt: number,
  language: Language,
): BlueprintFocus {
  const lot = findYourLot(data, profile.gender);
  const everyLot = data.parking.lots.flatMap((each) => each.polygon);
  return {
    ...none,
    camera: frameGround([...everyLot, ...fieldCorners(data)], { tilt, padding: 0.12 }),
    lotId: lot?.id ?? null,
    lotCategoryId: lot?.categoryId ?? null,
    pins: lot
      ? [
          {
            at: centerOf(lot.polygon),
            name: translate(language, "blueprint.yourLot", { lot: lotLabel(data, lot.id) }),
          },
        ]
      : [],
  };
}

function seatingFocus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  tilt: number,
  language: Language,
): BlueprintFocus {
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  if (!seat) return { ...none, camera: frameGround(fieldCorners(data), { tilt }) };
  const at: GroundPoint = [seat.x, seat.z];
  const name = graduate
    ? translate(language, "blueprint.seatPlace", { row: seat.row, number: seat.number })
    : translate(language, "blueprint.yourCollegeArea");
  return {
    ...none,
    camera: frameGround([at], { tilt, minSpan: 48 }),
    blockId: seat.blockId,
    seat: at,
    pins: [{ at, name }],
  };
}

export function stationFocus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  stationId: string,
  language: Language = defaultLanguage,
): BlueprintFocus {
  const tilt = tilts[stationId] ?? usualTilt;
  if (stationId === "parking") return parkingFocus(data, profile, tilt, language);
  if (stationId === "seating") return seatingFocus(data, profile, graduate, tilt, language);
  if (stationId === "rehearsal") {
    return {
      ...none,
      camera: frameGround(fieldCorners(data), { tilt, padding: 0.5 }),
      pins: [{ at: data.seating.stage.center, name: translate(language, "blueprint.stage") }],
      showsMarch: true,
      showsStage: true,
    };
  }
  if (stationId === "procession") {
    const points = [...stageCorners(data), data.procession.stageCrossing];
    return {
      ...none,
      camera: frameGround(points, { tilt, minSpan: 90, padding: 0.6 }),
      pins: [
        {
          at: data.procession.stageCrossing,
          name: translate(language, "blueprint.yourStageCrossing"),
        },
      ],
      showsMarch: true,
      showsStage: true,
    };
  }
  // The campus stations (buses, gate, after); any other station sees the stadium from afar.
  const view = getCampusView(data, profile, graduate, stationId);
  return {
    ...none,
    camera: frameGround(view.mapFocus, { tilt, minSpan: 160, padding: 0.5 }),
    lineId: stationId === "buses" || stationId === "after" ? view.yourLineId : null,
    paths: view.walkPaths,
    pins: view.pins,
  };
}
