// Stands a loaded 3D model on the plinth: scaled to a given height, centered, its feet on the
// ground, and optionally mirrored left to right. Pure math, so it is tested on its own.
// Feature 40. Owner: stream 8 (chapters and card objects).

export type Triple = [number, number, number];

export interface ModelBounds {
  min: Triple;
  max: Triple;
}

export interface ModelFit {
  scale: Triple;
  position: Triple;
}

export function fitModel(bounds: ModelBounds, height: number, mirrored: boolean): ModelFit {
  const [minX, minY, minZ] = bounds.min;
  const [maxX, maxY, maxZ] = bounds.max;
  const size = Math.max(maxY - minY, Number.EPSILON);
  const scale = height / size;
  const sideScale = mirrored ? -scale : scale;
  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  return {
    scale: [sideScale, scale, scale],
    position: [-centerX * sideScale, -minY * scale, -centerZ * scale],
  };
}
