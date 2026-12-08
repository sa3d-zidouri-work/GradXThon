// Made-up face fingerprints for the photo tests: no real faces and no face model, just numbers
// shaped like the model's output, from a seeded generator so every run is the same.
// Owner: stream 11 (find my photos).
import type { IndexedFace, IndexedPhoto, PhotoIndex } from "@/photos/photo-index";

/** A small seeded random generator (mulberry32). */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bellCurve(random: () => number, spread: number): number {
  const u = Math.max(random(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random()) * spread;
}

/** One person's "true" fingerprint: 128 numbers about as large as the model's. */
export function fakePerson(seed: number): number[] {
  const random = seededRandom(seed);
  return Array.from({ length: 128 }, () => bellCurve(random, 0.09));
}

/** Another picture of the same person: the same fingerprint with a little noise. */
export function anotherShotOf(person: number[], seed: number, noise = 0.02): number[] {
  const random = seededRandom(seed);
  return person.map((value) => value + bellCurve(random, noise));
}

export function faceOf(fingerprint: number[]): IndexedFace {
  return { box: { x: 0.4, y: 0.2, width: 0.15, height: 0.2 }, fingerprint };
}

export function photoWith(id: string, fingerprints: number[][]): IndexedPhoto {
  return {
    id,
    src: `/photos/test/${id}.jpg`,
    width: 1200,
    height: 800,
    caption: id,
    faces: fingerprints.map(faceOf),
  };
}

export function albumOf(photos: IndexedPhoto[]): PhotoIndex {
  return { title: "ألبوم اختبار", model: "test", photos };
}
