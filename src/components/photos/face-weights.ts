// Downloads the face models' weights ourselves, counting the bytes as they arrive, so the page
// can show a real progress bar; then face-api builds each model from them. The total comes from
// the weight manifests, so nothing about the files' sizes is written by hand.
// Feature: find all your photos (fast, visible model loading). Owner: stream 11 (find my photos).
type FaceApi = typeof import("@vladmandic/face-api");
type WeightSpecs = Parameters<FaceApi["tf"]["io"]["decodeWeights"]>[1];
type WeightMap = ReturnType<FaceApi["tf"]["io"]["decodeWeights"]>;

interface WeightGroup {
  paths: string[];
  weights: WeightSpecs;
}

const BYTES_PER_VALUE: Record<string, number> = { uint8: 1, uint16: 2, float16: 2 };

async function readJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return response.json() as Promise<T>;
}

/** How many bytes a manifest's weight files hold. */
export function weightBytes(groups: WeightGroup[]): number {
  return groups
    .flatMap((group) => group.weights)
    .reduce((sum, spec) => {
      const values = spec.shape.reduce((product, size) => product * size, 1);
      const quantized = spec.quantization?.dtype;
      return sum + values * (quantized ? (BYTES_PER_VALUE[quantized] ?? 4) : 4);
    }, 0);
}

async function fetchCounting(url: string, onBytes: (bytes: number) => void): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Could not load ${url}`);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    length += value.length;
    onBytes(value.length);
  }
  const all = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.length;
  }
  return all;
}

export interface WeightDownload {
  manifests: WeightGroup[][];
  totalBytes: number;
}

/** Reads the small manifests first, so the total is known before the big files start. */
export async function readManifests(folder: string, names: string[]): Promise<WeightDownload> {
  const manifests = await Promise.all(
    names.map((name) => readJson<WeightGroup[]>(`${folder}/${name}-weights_manifest.json`)),
  );
  return { manifests, totalBytes: manifests.reduce((sum, groups) => sum + weightBytes(groups), 0) };
}

export async function downloadWeights(
  faceapi: FaceApi,
  folder: string,
  groups: WeightGroup[],
  onBytes: (bytes: number) => void,
): Promise<WeightMap> {
  const maps = await Promise.all(
    groups.map(async (group) => {
      const parts = await Promise.all(
        group.paths.map((path) => fetchCounting(`${folder}/${path}`, onBytes)),
      );
      const joined = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
      parts.reduce((offset, part) => (joined.set(part, offset), offset + part.length), 0);
      return faceapi.tf.io.decodeWeights(joined.buffer, group.weights);
    }),
  );
  return Object.assign({}, ...maps) as WeightMap;
}
