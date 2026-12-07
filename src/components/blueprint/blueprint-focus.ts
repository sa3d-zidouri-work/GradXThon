// What the picture at the top of a station shows: where the camera rests, what lights up
// (your lot, your walk, your seat, the stage and the march), its title and its legend. Only
// the stations about a place have a picture. The campus stations reuse the campus scene's own
// plan, so the picture and the 3D view always agree.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import { lotLabel } from "@/components/exit/lot-label";
import { findYourLot } from "@/components/exit/your-lot";
import { getCampusView } from "@/three/campus/campus-view";
import { seatForProfile } from "@/three/stadium/seat-layout";
import { frameGround, type BlueprintCamera } from "./blueprint-camera";
import { centerOf } from "./blueprint-shapes";

export interface BlueprintPin {
  at: GroundPoint;
  name: string;
}

/** The drawing styles the legend can explain. */
export type LegendMark = "you" | "lot" | "stadium" | "walk" | "march" | "seats";

export interface LegendItem {
  mark: LegendMark;
  label: string;
}

export interface BlueprintFocus {
  camera: BlueprintCamera;
  title: string;
  legend: LegendItem[];
  lotId: string | null;
  /** Lots of this parking category carry a full label; the rest only their number. */
  lotCategoryId: string | null;
  lineId: string | null;
  paths: GroundPoint[][];
  pins: BlueprintPin[];
  blockId: string | null;
  showsMarch: boolean;
  showsStage: boolean;
}

/** The stations that have a picture, with how far each drawing leans back, in degrees. */
const tilts = { rehearsal: 38, parking: 26, gate: 34, seating: 44, after: 32 };

export type PictureStation = keyof typeof tilts;

export function hasPicture(stationId: string): stationId is PictureStation {
  return stationId in tilts;
}

const none = {
  lotId: null,
  lotCategoryId: null,
  lineId: null,
  paths: [],
  pins: [],
  blockId: null,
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

function rehearsalFocus(data: JourneyData, tilt: number): BlueprintFocus {
  return {
    ...none,
    camera: frameGround(fieldCorners(data), { tilt, padding: 0.5 }),
    title: "ملعب البروفة والحفل",
    legend: [
      { mark: "you", label: "المنصة" },
      { mark: "march", label: "مسار المسيرة" },
      { mark: "seats", label: "مقاعد الخريجين" },
    ],
    pins: [{ at: data.seating.stage.center, name: "المنصة" }],
    showsMarch: true,
    showsStage: true,
  };
}

function parkingFocus(data: JourneyData, profile: Profile, tilt: number): BlueprintFocus {
  const lot = findYourLot(data, profile.gender);
  const everyLot = data.parking.lots.flatMap((each) => each.polygon);
  return {
    ...none,
    camera: frameGround([...everyLot, ...fieldCorners(data)], { tilt, padding: 0.12 }),
    title: "مواقف الحفل حول الاستاد",
    legend: [
      ...(lot ? [{ mark: "you" as const, label: "موقفك" }] : []),
      { mark: "lot", label: "مواقف الحفل" },
      { mark: "stadium", label: "الاستاد" },
    ],
    lotId: lot?.id ?? null,
    lotCategoryId: lot?.categoryId ?? null,
    pins: lot ? [{ at: centerOf(lot.polygon), name: `موقفك ${lotLabel(data, lot.id)}` }] : [],
  };
}

function seatingFocus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  tilt: number,
): BlueprintFocus {
  const seat = seatForProfile(data.seating.blocks, profile, graduate);
  const title = "مقعدك في الملعب";
  if (!seat)
    return { ...none, camera: frameGround(fieldCorners(data), { tilt }), title, legend: [] };
  const at: GroundPoint = [seat.x, seat.z];
  return {
    ...none,
    camera: frameGround([at], { tilt, minSpan: 48 }),
    title,
    legend: [
      { mark: "you", label: graduate ? "مقعدك" : "منطقة كليتك" },
      { mark: "seats", label: "مقاعد كليتك" },
    ],
    blockId: seat.blockId,
    pins: [{ at, name: graduate ? `صف ${seat.row} · مقعد ${seat.number}` : "منطقة كليتك" }],
  };
}

export function stationFocus(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
  stationId: PictureStation,
): BlueprintFocus {
  const tilt = tilts[stationId];
  if (stationId === "rehearsal") return rehearsalFocus(data, tilt);
  if (stationId === "parking") return parkingFocus(data, profile, tilt);
  if (stationId === "seating") return seatingFocus(data, profile, graduate, tilt);

  const view = getCampusView(data, profile, graduate, stationId);
  const isGate = stationId === "gate";
  return {
    ...none,
    camera: frameGround(view.mapFocus, { tilt, minSpan: 160, padding: 0.5 }),
    title: isGate ? "طريقك من مبنى التجمع إلى بوابتك" : "طرق الخروج ونقطة اللقاء",
    legend: [
      { mark: "you", label: isGate ? "مبنى التجمع وبوابتك" : "نقطة اللقاء" },
      { mark: "walk", label: isGate ? "طريق المشي" : "طرق الخروج" },
    ],
    lineId: isGate ? null : view.yourLineId,
    paths: view.walkPaths,
    pins: view.pins,
  };
}
