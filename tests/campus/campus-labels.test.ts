// The campus name tags: every lot is tagged, your lot by its name and in gold, your line's
// stops and the station's pins in gold, tags follow their places on screen and never cover
// a more important tag.
// Features 16, 21, 24. Owner: stream 7.
import { PerspectiveCamera } from "three";
import { describe, expect, it } from "vitest";
import type { Profile } from "@/contracts/domain";
import { getCampusLabels } from "@/three/campus/campus-labels";
import { getCampusView } from "@/three/campus/campus-view";
import { LabelBoard } from "@/three/campus/label-board";
import { dataWithKnownPlans } from "../exit/fixtures";

const man: Profile = { gender: "male", collegeCode: "CCM", degree: "bachelor" };

describe("campus labels", () => {
  const data = dataWithKnownPlans();

  it("tags every lot and names yours in gold", () => {
    const labels = getCampusLabels(data, getCampusView(data, man, null, "parking"));
    const lots = labels.filter((label) => label.id.startsWith("lot-"));
    expect(lots).toHaveLength(data.parking.lots.filter((lot) => lot.polygon.length >= 3).length);
    const yours = lots.filter((label) => label.isYours);
    expect(yours.map((label) => label.text)).toEqual([data.parking.lots[2].name]);
  });

  it("tags the stops of your line and the station's pins", () => {
    const buses = getCampusLabels(data, getCampusView(data, man, null, "buses"));
    const stops = buses.filter((label) => label.id.startsWith("stop-"));
    expect(stops.map((label) => label.text)).toEqual(
      data.busLines.lines[0].stops.map((stop) => stop.name),
    );
    const after = getCampusLabels(data, getCampusView(data, man, null, "after"));
    expect(after.find((label) => label.id.startsWith("pin-"))?.text).toBe("ساحة العيادة");
  });

  it("gives no second tag to a lot that one of your stops already names", () => {
    const [green, ...otherLines] = data.busLines.lines;
    const stops = green.stops.map((stop, index) =>
      index === 1 ? { ...stop, lotIds: ["42"] } : stop,
    );
    const named = {
      ...data,
      busLines: { ...data.busLines, lines: [{ ...green, stops }, ...otherLines] },
    };
    const ids = getCampusLabels(named, getCampusView(named, man, null, "buses")).map(
      (label) => label.id,
    );
    expect(ids).not.toContain("lot-42");
    expect(ids).toContain("lot-59");
    expect(ids).toContain("lot-P71");
  });
});

describe("label board", () => {
  const camera = new PerspectiveCamera(60, 2, 0.1, 1000);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  function tagAt(board: LabelBoard, place: [number, number, number]) {
    const element = { style: {} } as HTMLElement;
    board.attach("tag", element, place);
    board.place(camera, 800, 400);
    return element.style;
  }

  it("puts a tag in the middle of the screen when its place is straight ahead", () => {
    const style = tagAt(new LabelBoard(), [0, 0, 0]);
    expect(style.visibility).toBe("visible");
    expect(style.transform).toBe("translate(400px, 200px) translate(-50%, -50%)");
  });

  it("hides a tag whose place is behind the camera", () => {
    expect(tagAt(new LabelBoard(), [0, 0, 20]).visibility).toBe("hidden");
  });

  it("hides a tag that would cover a more important one", () => {
    const board = new LabelBoard();
    const tag = () => ({ style: {}, offsetWidth: 80, offsetHeight: 20 }) as HTMLElement;
    const [stop, lot, farLot] = [tag(), tag(), tag()];
    board.attach("lot", lot, [0.2, 0, 0], 3);
    board.attach("stop", stop, [0, 0, 0], 2);
    board.attach("far-lot", farLot, [0, 2, 0], 3);
    board.place(camera, 800, 400);
    expect(stop.style.visibility).toBe("visible");
    expect(lot.style.visibility).toBe("hidden");
    expect(farLot.style.visibility).toBe("visible");
  });

  it("stops moving a tag once it is detached", () => {
    const board = new LabelBoard();
    const element = { style: {} } as HTMLElement;
    board.attach("tag", element, [0, 0, 0])();
    board.place(camera, 800, 400);
    expect(element.style.visibility).toBeUndefined();
  });
});
