// The KFUPM water tower as a light code part, turned on a lathe like a CAD revolve: an
// octagonal plinth, a slender fluted shaft, a collar, the tank swelling out and narrowing into
// a long spire, with light rings and a red aviation lamp. Used on phones and until the
// Artlist model (public/models/water-tower.glb) is in. Stands on y = 0.
// Detailed 3D landmark parts (feature 16). Owner: landmark parts (src/three/parts).
import { LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { box, buildOnce, placed, post, weldByMaterial } from "../part-kit";

/** Radius at each height, from the shaft foot to the spire tip (meters). */
const outline: [number, number][] = [
  [2.7, 2],
  [2.1, 38],
  [2.8, 38.2],
  [2.8, 39.4],
  [2.2, 39.6],
  [4.6, 42.5],
  [6.1, 46],
  [6.0, 48.5],
  [4.4, 52],
  [2.4, 56],
  [1.1, 61],
  [0.45, 67],
  [0.05, 74],
];

export const towerHeight = 74;

export const waterTowerShape = buildOnce(() => {
  const ribs = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    const radius = 2.45;
    return box(
      [0.35, 35, 0.35],
      [Math.cos(angle) * radius, 20.5, Math.sin(angle) * radius],
      [0, -angle, 0],
    );
  });
  return weldByMaterial({
    concrete: [
      post(7, 7.5, 1.2, [0, 0.6, 0], 8),
      post(4.2, 5, 1.2, [0, 1.8, 0], 8),
      new LatheGeometry(
        outline.map(([radius, height]) => new Vector2(radius, height)),
        32,
      ),
      ...ribs,
    ],
    light: [
      placed(new TorusGeometry(2.85, 0.12, 6, 40), [0, 38.8, 0], [Math.PI / 2, 0, 0]),
      placed(new TorusGeometry(6.15, 0.14, 6, 48), [0, 47.2, 0], [Math.PI / 2, 0, 0]),
    ],
    beacon: [placed(new SphereGeometry(0.35, 10, 8), [0, towerHeight + 0.1, 0])],
  });
});
