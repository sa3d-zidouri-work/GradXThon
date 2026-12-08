// Tests that an album shows its English title, note and captions in English, keeps Arabic in
// Arabic, and keeps an untranslated caption as it is. Owner: stream 11 (find my photos).
import { describe, expect, it } from "vitest";
import { indexInLanguage, manifestInLanguage } from "@/photos/album-in-language";
import type { AlbumManifest } from "@/photos/album-manifest";
import { albumOf, photoWith } from "./fake-faces";

const manifest: AlbumManifest = {
  title: "ألبوم",
  note: "ملاحظة",
  photos: [
    { id: "gate", src: "/gate.jpg", caption: "عند البوابة" },
    { id: "field", src: "/field.jpg", caption: "في الملعب" },
  ],
  cast: [],
  english: { title: "Album", note: "Note", captions: { gate: "At the gate" } },
};

describe("album in the chosen language", () => {
  it("lays the English words over the Arabic ones in English", () => {
    const english = manifestInLanguage(manifest, "en");
    expect(english.title).toBe("Album");
    expect(english.note).toBe("Note");
    expect(english.photos.map((photo) => photo.caption)).toEqual(["At the gate", "في الملعب"]);
  });

  it("keeps the Arabic album as it is", () => {
    expect(manifestInLanguage(manifest, "ar")).toBe(manifest);
  });

  it("gives the prebuilt face index the same English title and captions", () => {
    const index = albumOf([photoWith("gate", []), photoWith("field", [])]);
    const english = indexInLanguage(index, manifest, "en");
    expect(english.title).toBe("Album");
    expect(english.photos[0].caption).toBe("At the gate");
    expect(english.photos[1].caption).toBe(index.photos[1].caption);
    expect(indexInLanguage(index, manifest, "ar")).toBe(index);
  });
});
