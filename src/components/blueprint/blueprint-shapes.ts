// The blueprint's drawing, built from the data files: roads, buildings, parking lots, bus
// lines, the stadium with its track, field, stage and seat blocks, the gates and the march
// route. Ground points are [x, z] in meters, which map straight to SVG x and y. Names follow
// the data's language; a gate without one is named in Arabic or English. Plain TypeScript,
// unit tested.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { lotLabel } from "@/components/exit/lot-label";
import { defaultLanguage, type Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { blockCorners } from "@/three/stadium/seat-layout";

export interface BlueprintShapes {
  roads: { id: string; d: string; width: number }[];
  buildings: { id: string; name: string; d: string; center: GroundPoint; isStadium: boolean }[];
  lots: { id: string; label: string; categoryId: string; d: string; center: GroundPoint }[];
  lines: { id: string; d: string; color: string }[];
  blocks: { id: string; d: string; color: string }[];
  gates: { id: number; at: GroundPoint; name: string }[];
  field: { length: number; width: number };
  track: { width: number; height: number; radius: number };
  stage: { x: number; y: number; width: number; height: number };
  march: string;
}

/** The running track's lanes reach this far beyond the field on every side, in meters. */
const trackMargin = 11;

/** An SVG path through the points; closed outlines end where they began. */
export function toPath(points: GroundPoint[], closed = false): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  const line = rest.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  return `M${first[0].toFixed(1)} ${first[1].toFixed(1)}${line}${closed ? "Z" : ""}`;
}

export function centerOf(points: GroundPoint[]): GroundPoint {
  const total = points.reduce(([sumX, sumY], [x, y]) => [sumX + x, sumY + y], [0, 0]);
  return [total[0] / points.length, total[1] / points.length];
}

/** "مبنى 54 (تجمع الخريجين)" → "مبنى 54": the map label drops the bracketed detail. */
export function shortName(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, "");
}

export function buildShapes(
  data: JourneyData,
  language: Language = defaultLanguage,
): BlueprintShapes {
  const colorOf = new Map(data.colleges.map((college) => [college.code, college.color]));
  const gateName = new Map(data.meta.gates.map((gate) => [gate.id, gate.name]));
  const { field, stage } = data.seating;
  return {
    roads: data.campus.roads.map((road) => ({
      id: road.id,
      d: toPath(road.path),
      width: road.width,
    })),
    buildings: data.campus.buildings.map((building) => {
      const center = centerOf(building.footprint);
      return {
        id: building.id,
        name: shortName(building.name),
        d: toPath(building.footprint, true),
        center,
        // The field is the origin of the ground frame, so the building around it is the stadium.
        isStadium: Math.hypot(center[0], center[1]) < field.width / 2,
      };
    }),
    lots: data.parking.lots
      .filter((lot) => lot.polygon.length >= 3)
      .map((lot) => ({
        id: lot.id,
        label: lotLabel(data, lot.id),
        categoryId: lot.categoryId,
        d: toPath(lot.polygon, true),
        center: centerOf(lot.polygon),
      })),
    lines: data.busLines.lines.map((line) => ({
      id: line.id,
      d: toPath(line.path),
      color: line.color,
    })),
    blocks: data.seating.blocks.map((block) => ({
      id: block.id,
      d: toPath(blockCorners(block), true),
      color: colorOf.get(block.collegeCode) ?? "#2c5e65",
    })),
    gates: data.seating.gates.map((gate) => ({
      id: gate.id,
      at: gate.position,
      name: gateName.get(gate.id) ?? translate(language, "blueprint.gateNumber", { id: gate.id }),
    })),
    field,
    track: {
      width: field.length + trackMargin * 2,
      height: field.width + trackMargin * 2,
      radius: field.width / 2 + trackMargin,
    },
    stage: {
      x: stage.center[0] - stage.depth / 2,
      y: stage.center[1] - stage.width / 2,
      width: stage.depth,
      height: stage.width,
    },
    march: toPath(data.procession.route),
  };
}
