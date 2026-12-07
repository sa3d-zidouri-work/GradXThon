// The procession line-up: every place in the line, in walking order, and when each place
// crosses the stage. "Your moment" (feature 14) and the procession view (stream 6) both use
// it, so the glowing figure crosses the stage at the time the card shows.
// Owner: stream 2 (journey engine).
import type { SeatingLayoutFile } from "@/contracts/data-files";
import type { EpochMs, Gender, Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { LineUpPlace } from "@/contracts/engine";
import { getGroupExitPosition } from "./exit-plan";
import { stageToExitMs } from "./procession-route";

interface LineUp {
  places: LineUpPlace[];
  placeByGraduateId: Map<string, LineUpPlace>;
}

type SeatingBlock = SeatingLayoutFile["blocks"][number];

/** The organizers' line-up chart: bachelor graduates walk before graduate studies. */
const degreeGroupOrder: Record<SeatingBlock["degreeGroup"], number> = { bachelor: 0, graduate: 1 };

const seatKey = (blockId: string, row: number, number: number) => `${blockId}/${row}/${number}`;

interface BlockInLine {
  block: SeatingBlock;
  groupId: string;
  groupOrder: number;
  collegeOrder: number;
}

/** Seating blocks say men or women; graduate records say male or female. */
const genderOfBlock: Record<SeatingBlock["group"], Gender> = { men: "male", women: "female" };

/** A graduate who belongs in this block: same college, gender and degree group. */
function graduateLike(block: SeatingBlock, graduates: Graduate[]): Graduate | undefined {
  const wantsBachelor = block.degreeGroup === "bachelor";
  return graduates.find(
    (graduate) =>
      graduate.collegeCode === block.collegeCode &&
      graduate.gender === genderOfBlock[block.group] &&
      (graduate.degree === "bachelor") === wantsBachelor,
  );
}

/**
 * Each block walks with the march group and college order of the graduates who belong in
 * it. A college's section can span several blocks; those keep the seating file's order.
 */
function blocksInWalkingOrder(data: JourneyData): BlockInLine[] {
  const blocks: BlockInLine[] = [];
  for (const block of data.seating.blocks) {
    const member = graduateLike(block, data.graduates);
    const group = data.procession.groups.find((candidate) => candidate.name === member?.marchGroup);
    if (!member || !group) continue;
    blocks.push({
      block,
      groupId: group.id,
      groupOrder: group.order,
      collegeOrder: member.collegeOrderInMarch,
    });
  }
  return blocks.sort(
    (a, b) =>
      a.groupOrder - b.groupOrder ||
      a.collegeOrder - b.collegeOrder ||
      degreeGroupOrder[a.block.degreeGroup] - degreeGroupOrder[b.block.degreeGroup],
  );
}

/**
 * The line, by the rules agreed with the procession stream:
 * 1. Groups in procession.json order; a graduate walks with the group named like their
 *    march group.
 * 2. Inside a group, colleges by their order in the march.
 * 3. Inside a college, the bachelor block before the graduate-studies block.
 * 4. Every block is full (rows x seats per row from the seating layout), so the line holds
 *    the whole class even when only some graduates are on record.
 * 5. Inside a block, row by row, then seat by seat.
 */
function buildLineUp(data: JourneyData): LineUp {
  const graduateIdBySeat = new Map(
    data.graduates.map((graduate) => [
      seatKey(graduate.seat.zone, graduate.seat.row, graduate.seat.number),
      graduate.id,
    ]),
  );
  const places: LineUpPlace[] = [];
  for (const { block, groupId } of blocksInWalkingOrder(data)) {
    for (let row = 1; row <= block.rows; row++) {
      for (let number = 1; number <= block.seatsPerRow; number++) {
        places.push({
          position: places.length,
          groupId,
          collegeCode: block.collegeCode,
          blockId: block.id,
          row,
          number,
          graduateId: graduateIdBySeat.get(seatKey(block.id, row, number)) ?? null,
        });
      }
    }
  }
  const placeByGraduateId = new Map<string, LineUpPlace>();
  for (const place of places) {
    if (place.graduateId) placeByGraduateId.set(place.graduateId, place);
  }
  return { places, placeByGraduateId };
}

const lineUpCache = new WeakMap<JourneyData, LineUp>();

function lineUpFor(data: JourneyData): LineUp {
  let lineUp = lineUpCache.get(data);
  if (!lineUp) {
    lineUp = buildLineUp(data);
    lineUpCache.set(data, lineUp);
  }
  return lineUp;
}

/** Every place in the procession, first walker first. */
export function getProcessionLineUp(data: JourneyData): LineUpPlace[] {
  return lineUpFor(data).places;
}

export function findPlaceInLine(data: JourneyData, graduate: Graduate): LineUpPlace | null {
  return lineUpFor(data).placeByGraduateId.get(graduate.id) ?? null;
}

/**
 * The first place of the profile's college, in the group that graduates of the same gender
 * and degree walk with. Typed profiles, with no graduate record, find their part of the line.
 */
export function findCollegeStart(data: JourneyData, profile: Profile): LineUpPlace | null {
  const sameGroup = data.graduates.find(
    (graduate) => graduate.gender === profile.gender && graduate.degree === profile.degree,
  );
  const group = data.procession.groups.find(
    (candidate) => candidate.name === sameGroup?.marchGroup,
  );
  if (!group) return null;
  const places = getProcessionLineUp(data);
  return (
    places.find(
      (place) => place.groupId === group.id && place.collegeCode === profile.collegeCode,
    ) ?? null
  );
}

/** When the place at this position crosses the stage. */
export function getStageCrossingAt(data: JourneyData, position: number): EpochMs {
  const { startOffsetMinutes, paceSecondsPerGraduate } = data.procession;
  return (
    data.meta.ceremonyStartsAt +
    startOffsetMinutes * 60_000 +
    position * paceSecondsPerGraduate * 1000
  );
}

/** When the place at this position walks out of its group's exit gate. */
export function getExitGateAt(data: JourneyData, position: number): EpochMs {
  const place = getProcessionLineUp(data)[position];
  const exitPosition = place ? getGroupExitPosition(data, place.groupId) : undefined;
  return getStageCrossingAt(data, position) + stageToExitMs(data.procession, exitPosition);
}

/** The place crossing the stage at this moment, or null before or after the procession. */
export function getPlaceOnStage(data: JourneyData, now: number): LineUpPlace | null {
  const elapsed = now - getStageCrossingAt(data, 0);
  if (elapsed < 0) return null;
  const position = Math.floor(elapsed / (data.procession.paceSecondsPerGraduate * 1000));
  return getProcessionLineUp(data)[position] ?? null;
}
