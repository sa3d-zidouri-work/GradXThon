// Gives an album's title, note and captions in the chosen language: in English, the manifest's
// English words are laid over the Arabic ones, for the manifest and its prebuilt face index
// alike. A caption with no English wording stays Arabic. Feature: find all your photos
// (Arabic and English). Owner: stream 11 (find my photos).
import type { Language } from "@/i18n/language";
import type { AlbumManifest } from "./album-manifest";
import type { PhotoIndex } from "./photo-index";

function englishOf(manifest: AlbumManifest, language: Language) {
  return language === "en" ? manifest.english : undefined;
}

export function manifestInLanguage(manifest: AlbumManifest, language: Language): AlbumManifest {
  const english = englishOf(manifest, language);
  if (!english) return manifest;
  return {
    ...manifest,
    title: english.title,
    note: english.note,
    photos: manifest.photos.map((photo) => ({
      ...photo,
      caption: english.captions[photo.id] ?? photo.caption,
    })),
  };
}

export function indexInLanguage(
  index: PhotoIndex,
  manifest: AlbumManifest,
  language: Language,
): PhotoIndex {
  const english = englishOf(manifest, language);
  if (!english) return index;
  return {
    ...index,
    title: english.title,
    photos: index.photos.map((photo) => ({
      ...photo,
      caption: english.captions[photo.id] ?? photo.caption,
    })),
  };
}
