// Checks that a loaded 3D graduate stands on the card's plinth: scaled to the asked height,
// centered, feet on the ground, and mirrored so the crest moves to the wearer's right.
// Feature 40. Owner: stream 8 (chapters and card objects).
import { describe, expect, it } from "vitest";
import { fitModel, type ModelBounds } from "@/three/objects/graduate-model/fit-model";

const tripoLikeBounds: ModelBounds = { min: [-0.4, -0.5, -0.2], max: [0.6, 0.5, 0.1] };

function placed(point: [number, number, number], fit: ReturnType<typeof fitModel>) {
  return point.map((value, axis) => value * fit.scale[axis] + fit.position[axis]);
}

describe("fitModel", () => {
  it("scales the model to the asked height with its feet on the ground", () => {
    const fit = fitModel(tripoLikeBounds, 1.75, false);
    expect(placed([0.1, -0.5, -0.05], fit)[1]).toBeCloseTo(0);
    expect(placed([0.1, 0.5, -0.05], fit)[1]).toBeCloseTo(1.75);
  });

  it("puts the middle of the model on the plinth's center", () => {
    const fit = fitModel(tripoLikeBounds, 1.75, false);
    const [x, , z] = placed([0.1, 0, -0.05], fit);
    expect(x).toBeCloseTo(0);
    expect(z).toBeCloseTo(0);
  });

  it("mirrors left and right but keeps the model centered", () => {
    const plain = fitModel(tripoLikeBounds, 1.75, false);
    const mirrored = fitModel(tripoLikeBounds, 1.75, true);
    const crest: [number, number, number] = [0.35, 0.2, 0.1];
    expect(placed(crest, mirrored)[0]).toBeCloseTo(-placed(crest, plain)[0]);
    expect(placed([0.1, 0, -0.05], mirrored)[0]).toBeCloseTo(0);
  });
});
