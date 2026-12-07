// What the blueprint shows for each station: where the camera rests and what lights up (your
// lot, your bus line, your walk, your seat, the stage and the march). The campus stations
// reuse the campus scene's own plan, so the map and the 3D view always agree.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { getCampusView } from "@/three/campus/campus-view";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { frameGround, type BlueprintCamera } from "./blueprint-camera";

export interface BlueprintPin {
  at: GroundPoint;
  name: string;
}

export interface BlueprintFocus {
  camera: BlueprintCamera;
  lotId: string | null;
  lineId: string | null;
  paths: GroundPoint[][];
  pins: BlueprintPin[];
  seat: GroundPoint | null;
  blockId: string | null;
  showsMarch: boolean;
  showsStage: boolean;
}

/** Buildings within this distance of the field make up the campus view. */
const nearbyMeters = 420;

const none: Omit<BlueprintFocus, "camera"> = {
  lotId: null,
  lineId: null,
  paths: [],
  pins: [],
  seat: null,
  blockId: null,
  showsMarch: false,
  showsStage: false,
};

function campusAround(data: JourneyData): GroundPoint[] {
  return data.campus.buildings
    .flatMap((building) => building.footprint)
    .filter(([x, y]) => Math.hypot(x, y) < nearbyMeters);
}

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

/** Each station leans and turns the drawing a little differently, so moving feels alive. */
const angles: Record<string, { tilt: number; spin: number }> = {
  "graduation-status": { tilt: 30, spin: -14 },
  "gown-schedule": { tilt: 34, spin: -4 },
  "gown-pickup": { tilt: 36, spin: 8 },
  invitations: { tilt: 32, spin: 16 },
  rehearsal: { tilt: 42, spin: 10 },
  parking: { tilt: 34, spin: -10 },
  buses: { tilt: 30, spin: 4 },
  gate: { tilt: 40, spin: -16 },
  seating: { tilt: 50, spin: -8 },
  procession: { tilt: 48, spin: 18 },
  after: { tilt: 36, spin: -6 },
};

/** What the blueprint shows for the station, with its pins named in the language. */
export function stationFocus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  stationId: string,
  language: Language = defaultLanguage,
): BlueprintFocus {
  const angle = angles[stationId] ?? { tilt: 32, spin: 0 };
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const seatPoint: GroundPoint | null = seat ? [seat.x, seat.z] : null;

  if (stationId === "seating" && seatPoint) {
    return {
      ...none,
      camera: frameGround([seatPoint], { ...angle, minSpan: 34 }),
      seat: seatPoint,
      blockId: seat?.blockId ?? null,
      pins: [{ at: seatPoint, name: translate(language, "blueprint.yourSeat") }],
    };
  }
  if (stationId === "procession") {
    const points = [...stageCorners(data), data.procession.stageCrossing];
    return {
      ...none,
      camera: frameGround(points, { ...angle, minSpan: 90, padding: 0.6 }),
      seat: seatPoint,
      showsMarch: true,
      showsStage: true,
      pins: [
        {
          at: data.procession.stageCrossing,
          name: translate(language, "blueprint.yourStageCrossing"),
        },
      ],
    };
  }
  if (stationId === "rehearsal") {
    return {
      ...none,
      camera: frameGround(fieldCorners(data), { ...angle, padding: 0.5 }),
      showsMarch: true,
      showsStage: true,
    };
  }
  const view = getCampusView(data, profile, graduate, stationId);
  const isCampusStation = ["parking", "buses", "gate", "after"].includes(stationId);
  if (!isCampusStation) {
    return { ...none, camera: frameGround(campusAround(data), { ...angle, padding: 0.15 }) };
  }
  return {
    ...none,
    camera: frameGround(view.mapFocus, { ...angle, minSpan: 160, padding: 0.35 }),
    lotId: stationId === "parking" ? view.yourLotId : null,
    lineId: stationId === "buses" || stationId === "after" ? view.yourLineId : null,
    paths: view.walkPaths,
    pins: view.pins,
  };
}
