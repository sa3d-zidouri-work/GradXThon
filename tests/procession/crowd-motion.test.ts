// How the crowd's bodies move between frames: a walk eases in and out instead of snapping,
// a figure that stops brings its feet together, standing up takes a moment with a lean
// forward, and walkers glance at the stage only while passing near it.
// The gowned figure used everywhere. Owner: stream 6 (procession and figures).
import { BoxGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { createCrowdMotion, placeCrowd } from "@/three/figures/crowd-motion";
import { type FigurePiece, seatedDrop } from "@/three/figures/figure-shape";

const frameMs = 16;

/** One figure facing +z, with a body piece and one shoe. */
function oneFigure() {
  const pieces: FigurePiece[] = [
    { material: "gown", geometry: new BoxGeometry() },
    { material: "gown", geometry: new BoxGeometry(), foot: 1 },
  ];
  const meshes = pieces.map((piece) => new InstancedMesh(piece.geometry, new MeshBasicMaterial(), 1));
  const bodyMotion = new InstancedBufferAttribute(new Float32Array(3), 3);
  const motion = createCrowdMotion(1);
  const figure = { z: 0, walked: 0, seated: false };
  let now = 0;
  const place = (glanceAt?: [number, number]) => {
    placeCrowd({
      meshes,
      pieces,
      indices: [0],
      motion,
      bodyMotion,
      glanceAt,
      now,
      poseFigure: (_, pose) => {
        Object.assign(pose, { x: 0, y: 0, z: figure.z, heading: 0, walked: figure.walked, seated: figure.seated });
      },
    });
    now += frameMs;
  };
  const walkFor = (ms: number, glanceAt?: [number, number]) => {
    for (let time = 0; time < ms; time += frameMs) {
      figure.z += 0.02;
      figure.walked += 0.02;
      place(glanceAt);
    }
  };
  const standFor = (ms: number) => {
    for (let time = 0; time < ms; time += frameMs) place();
  };
  const matrixOf = (mesh: InstancedMesh) => {
    const matrix = new Matrix4();
    mesh.getMatrixAt(0, matrix);
    return matrix;
  };
  const body = () => new Vector3().setFromMatrixPosition(matrixOf(meshes[0]));
  const shoe = () => new Vector3().setFromMatrixPosition(matrixOf(meshes[1]));
  const up = () => new Vector3(0, 1, 0).transformDirection(matrixOf(meshes[0]));
  const state = () => Array.from(bodyMotion.array);
  return { figure, place, walkFor, standFor, body, shoe, up, state };
}

describe("placeCrowd", () => {
  it("eases a walk in and out, and brings the feet together once stopped", () => {
    const crowd = oneFigure();
    crowd.place();
    crowd.walkFor(frameMs);
    expect(crowd.state()[1]).toBeGreaterThan(0);
    expect(crowd.state()[1]).toBeLessThan(0.5);
    crowd.walkFor(1000);
    expect(crowd.state()[1]).toBeGreaterThan(0.99);
    crowd.standFor(frameMs);
    expect(crowd.state()[1]).toBeGreaterThan(0.5);
    crowd.standFor(1000);
    expect(crowd.state()[1]).toBeLessThan(0.01);
    expect(Math.abs(crowd.shoe().z - crowd.body().z)).toBeLessThan(0.01);
  });

  it("stands up from the chair over a moment, leaning forward on the way", () => {
    const crowd = oneFigure();
    crowd.figure.seated = true;
    crowd.place();
    expect(crowd.body().y).toBeCloseTo(-seatedDrop);
    crowd.figure.seated = false;
    crowd.standFor(350);
    expect(crowd.body().y).toBeGreaterThan(-seatedDrop);
    expect(crowd.body().y).toBeLessThan(0);
    expect(crowd.up().z).toBeGreaterThan(0.1);
    crowd.standFor(500);
    expect(crowd.body().y).toBeCloseTo(0);
    expect(crowd.up().z).toBeCloseTo(0);
  });

  it("glances at the stage while walking past it, never back over the shoulder", () => {
    const ahead = oneFigure();
    ahead.walkFor(2000, [6, 10]);
    expect(ahead.state()[2]).toBeGreaterThan(0.1);
    const behind = oneFigure();
    behind.walkFor(2000, [0, -10]);
    expect(behind.state()[2]).toBe(0);
    const standing = oneFigure();
    standing.standFor(2000);
    expect(standing.state()[2]).toBe(0);
  });
});
