// Builds the stepped stands: a cross-section of rows (front wall, treads, risers), then the
// walkway and grass bank behind them, swept along each part of the oval, so the whole bowl
// is a handful of draw calls. Feature 11. Owner: stream 5 (3D stadium and world).
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { OvalPoint } from "./oval-path";

/** A cross-section of the stands: [distance out from the front wall, height] pairs. */
export type StandProfile = [number, number][];

interface StepOptions {
  rows: number;
  rowDepth: number;
  rowRise: number;
  frontWallHeight: number;
  walkwayDepth: number;
  embankmentDepth: number;
}

/** The seating part: a low wall, then rows climbing outward. Ends at the last row's top. */
export function steppedProfile(options: StepOptions): StandProfile {
  const { rows, rowDepth, rowRise, frontWallHeight } = options;
  const profile: StandProfile = [
    [0, 0],
    [0, frontWallHeight],
  ];
  for (let row = 0; row < rows; row += 1) {
    const height = frontWallHeight + row * rowRise;
    profile.push([(row + 1) * rowDepth, height]);
    profile.push([(row + 1) * rowDepth, height + rowRise]);
  }
  return profile;
}

/** Behind the rows: the top walkway with its railing, then the bank sloping to the ground. */
export function bankProfile(options: StepOptions): StandProfile {
  const { rows, rowDepth, rowRise, frontWallHeight, walkwayDepth, embankmentDepth } = options;
  const start = rows * rowDepth;
  const top = frontWallHeight + rows * rowRise;
  const back = start + walkwayDepth;
  return [
    [start, top],
    [back, top],
    [back, top + 1.1],
    [back + 0.3, top + 1.1],
    [back + 0.3, top - 0.8],
    [back + embankmentDepth, 0],
  ];
}

/** Where a spectator in row `row` (from 0) sits: distance out from the front wall and height. */
export function rowSeat(options: StepOptions, row: number): { out: number; height: number } {
  return {
    out: (row + 0.5) * options.rowDepth,
    height: options.frontWallHeight + row * options.rowRise,
  };
}

/**
 * Sweeps the profile along the path. Texture u runs along the path (0 to 1) and v climbs the
 * profile (0 at the front wall, 1 at the back), so a canvas can paint letters on the rows.
 */
export function sweepProfile(path: OvalPoint[], profile: StandProfile): BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const columns = profile.length;

  path.forEach((point, pathIndex) => {
    profile.forEach(([out, height], profileIndex) => {
      positions.push(point.x + point.outX * out, height, point.z + point.outZ * out);
      uvs.push(pathIndex / (path.length - 1), profileIndex / (columns - 1));
    });
  });

  for (let pathIndex = 0; pathIndex < path.length - 1; pathIndex += 1) {
    for (let profileIndex = 0; profileIndex < columns - 1; profileIndex += 1) {
      const here = pathIndex * columns + profileIndex;
      const next = here + columns;
      indices.push(here, here + 1, next, next, here + 1, next + 1);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
