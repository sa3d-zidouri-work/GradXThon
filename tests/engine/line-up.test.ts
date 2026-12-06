// The procession line-up follows the organizers' line-up rules and holds every seat once,
// and each place crosses the stage at its own time. Feature 14 (shared with stream 6).
import { describe, expect, it } from "vitest";
import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import {
  findPlaceInLine,
  getPlaceOnStage,
  getProcessionLineUp,
  getStageCrossingAt,
} from "@/engine";

const data = getJourneyData();
const lineUp = getProcessionLineUp(data);
const graduateById = new Map(data.graduates.map((graduate) => [graduate.id, graduate]));
const groupOrder = (groupId: string) =>
  data.procession.groups.find((group) => group.id === groupId)!.order;
const paceMs = data.procession.paceSecondsPerGraduate * 1000;

describe("procession line-up", () => {
  it("holds every seat of every block exactly once, numbered from 0", () => {
    const seats = data.seating.blocks.reduce(
      (sum, block) => sum + block.rows * block.seatsPerRow,
      0,
    );
    expect(lineUp).toHaveLength(seats);
    expect(lineUp.map((place) => place.position)).toEqual(lineUp.map((_, index) => index));
    const keys = new Set(lineUp.map((place) => `${place.blockId}/${place.row}/${place.number}`));
    expect(keys.size).toBe(seats);
  });

  it("gives every mock graduate the place of their own seat", () => {
    for (const graduate of data.graduates) {
      const place = findPlaceInLine(data, graduate);
      expect(place).toMatchObject({
        blockId: graduate.seat.zone,
        row: graduate.seat.row,
        number: graduate.seat.number,
        collegeCode: graduate.collegeCode,
        graduateId: graduate.id,
      });
    }
  });

  it("starts with the men and ends with the women, groups in procession.json order", () => {
    expect(lineUp[0].groupId).toBe("men");
    expect(lineUp.at(-1)?.groupId).toMatch(/^women/);
    for (let index = 1; index < lineUp.length; index++) {
      expect(groupOrder(lineUp[index].groupId)).toBeGreaterThanOrEqual(
        groupOrder(lineUp[index - 1].groupId),
      );
    }
  });

  it("walks colleges in march order inside each group", () => {
    const walkers = lineUp.flatMap((place) =>
      place.graduateId ? [graduateById.get(place.graduateId)!] : [],
    );
    for (let index = 1; index < walkers.length; index++) {
      const [before, after] = [walkers[index - 1], walkers[index]];
      if (before.marchGroup !== after.marchGroup) continue;
      expect(after.collegeOrderInMarch).toBeGreaterThanOrEqual(before.collegeOrderInMarch);
    }
  });

  it("puts a college's bachelor block before its graduate-studies block", () => {
    const blockDegree = new Map(data.seating.blocks.map((block) => [block.id, block.degreeGroup]));
    const firstIndex = (blockId: string) => lineUp.findIndex((place) => place.blockId === blockId);
    expect(firstIndex("CCM-MB")).toBeLessThan(firstIndex("CCM-MG"));
    for (const place of lineUp.slice(1)) {
      const before = lineUp[place.position - 1];
      if (before.collegeCode === place.collegeCode && before.groupId === place.groupId) {
        const order = [blockDegree.get(before.blockId), blockDegree.get(place.blockId)];
        expect(order).not.toEqual(["graduate", "bachelor"]);
      }
    }
  });

  it("walks a block with nobody on record with its college, in seating file order", () => {
    const ccmMen = (degreeGroup: string) =>
      data.seating.blocks
        .filter(
          (b) => b.collegeCode === "CCM" && b.group === "men" && b.degreeGroup === degreeGroup,
        )
        .map((block) => block.id);
    const primary = data.seating.blocks.find((block) => block.id === "CCM-MB")!;
    const withExtraBlock: JourneyData = {
      ...data,
      seating: {
        ...data.seating,
        blocks: [...data.seating.blocks, { ...primary, id: "CCM-MB-extra" }],
      },
    };
    const blockOrder = [
      ...new Set(getProcessionLineUp(withExtraBlock).map((place) => place.blockId)),
    ];
    expect(blockOrder.filter((blockId) => blockId.startsWith("CCM-M"))).toEqual([
      ...ccmMen("bachelor"),
      "CCM-MB-extra",
      ...ccmMen("graduate"),
    ]);
  });

  it("goes row by row, then seat by seat, inside a block", () => {
    const block = lineUp.filter((place) => place.blockId === "CEP-MB");
    expect(block.slice(0, 2).map((place) => [place.row, place.number])).toEqual([
      [1, 1],
      [1, 2],
    ]);
    const firstOfRowTwo = block.findIndex((place) => place.row === 2);
    expect(firstOfRowTwo).toBe(data.seating.blocks.find((b) => b.id === "CEP-MB")!.seatsPerRow);
  });
});

describe("stage crossing times", () => {
  const firstCrossing = data.meta.ceremonyStartsAt + data.procession.startOffsetMinutes * 60_000;

  it("starts the procession at the start offset and spaces places by the pace", () => {
    expect(getStageCrossingAt(data, 0)).toBe(firstCrossing);
    expect(getStageCrossingAt(data, 10) - getStageCrossingAt(data, 9)).toBe(paceMs);
  });

  it("knows who is on stage at any moment of the procession", () => {
    expect(getPlaceOnStage(data, firstCrossing - 1)).toBeNull();
    expect(getPlaceOnStage(data, firstCrossing)?.position).toBe(0);
    expect(getPlaceOnStage(data, getStageCrossingAt(data, 42) + paceMs / 2)?.position).toBe(42);
    expect(getPlaceOnStage(data, getStageCrossingAt(data, lineUp.length))).toBeNull();
  });
});
