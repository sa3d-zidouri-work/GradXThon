// The date palm as a part, for the rings of palms around the stadium: a ringed trunk one meter
// tall (scaled to each palm's height) and a crown of eleven drooping fronds, built at the
// crown's base. Both are shared by every instanced palm.
// Detailed 3D landmark parts (features 11, 17). Owner: landmark parts (src/three/parts).
import { CylinderGeometry, type BufferGeometry, SphereGeometry } from "three";
import { box, buildOnce, placed, weld } from "../part-kit";

const frondCount = 11;
const frondSegments = 4;

/** One frond: a chain of flat leaf segments that arcs out and droops toward its tip. */
function frond(turn: number, lift: number): BufferGeometry[] {
  const pieces: BufferGeometry[] = [];
  const segmentLength = 0.85;
  let x = 0;
  let y = 0;
  for (let segment = 0; segment < frondSegments; segment++) {
    const pitch = lift - segment * 0.38;
    const width = 0.75 - segment * 0.14;
    const midX = x + (Math.cos(pitch) * segmentLength) / 2;
    const midY = y + (Math.sin(pitch) * segmentLength) / 2;
    const leaf = box([segmentLength, 0.03, width], [0, 0, 0], [0, 0, pitch]);
    leaf.translate(midX, midY, 0);
    leaf.rotateY(turn);
    pieces.push(leaf);
    x += Math.cos(pitch) * segmentLength;
    y += Math.sin(pitch) * segmentLength;
  }
  return pieces;
}

export const palmShape = buildOnce(() => {
  const rings = Array.from({ length: 10 }, (_, ring) => {
    const radius = 0.3 - ring * 0.01 + 0.02;
    return placed(new CylinderGeometry(radius, radius, 0.02, 7), [0, 0.06 + ring * 0.095, 0]);
  });
  const fronds = Array.from({ length: frondCount }, (_, index) =>
    frond((index / frondCount) * Math.PI * 2, index % 2 ? 0.55 : 0.85),
  ).flat();
  return {
    /** One meter tall, standing on y = 0: scale y by the palm's height. */
    trunk: weld([placed(new CylinderGeometry(0.2, 0.3, 1, 7), [0, 0.5, 0]), ...rings]),
    /** Built at the crown's base, at full size. */
    crown: weld([...fronds, placed(new SphereGeometry(0.32, 7, 5), [0, 0.05, 0])]),
  };
});
