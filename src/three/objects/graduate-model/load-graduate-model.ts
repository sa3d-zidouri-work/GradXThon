// Loads a 3D graduate file once per page and shares it between cards. A file that is missing or
// cannot be read gives null, so the card keeps its hand-built miniature instead.
// Files may be compressed with meshopt (gltf-transform), which this loader decodes.
// Feature 40. Owner: stream 8 (chapters and card objects).
import type { Object3D } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const loads = new Map<string, Promise<Object3D | null>>();

export function loadGraduateModel(url: string): Promise<Object3D | null> {
  let load = loads.get(url);
  if (!load) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    load = loader.loadAsync(url).then(
      (gltf) => gltf.scene,
      () => null,
    );
    loads.set(url, load);
  }
  return load;
}
