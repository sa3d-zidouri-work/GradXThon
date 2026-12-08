// Copies the three face models the photos page uses from the installed @vladmandic/face-api
// package into public/models/face-api, where the browser loads them. Run it again after
// upgrading the package: node scripts/photos/copy-face-models.mjs
// Feature: find all your photos. Owner: stream 11 (find my photos).
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const MODELS = ["tiny_face_detector_model", "face_landmark_68_model", "face_recognition_model"];
const from = join("node_modules", "@vladmandic", "face-api", "model");
const to = join("public", "models", "face-api");

mkdirSync(to, { recursive: true });
for (const model of MODELS) {
  for (const file of [`${model}-weights_manifest.json`, `${model}.bin`]) {
    copyFileSync(join(from, file), join(to, file));
    console.log(`copied ${file}`);
  }
}
