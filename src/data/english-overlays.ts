// The English wording for each data file, kept in data/en. Each overlay holds only translated
// texts (see text-overlay.ts); the Arabic files in data/ stay the one source of facts.
// Requirement: the whole site in Arabic and English. Owner: integration.
import busLines from "../../data/en/bus-lines.json";
import cameraShots from "../../data/en/camera-shots.json";
import campus from "../../data/en/campus.json";
import chapters from "../../data/en/chapters.json";
import colleges from "../../data/en/colleges.json";
import crowd from "../../data/en/crowd.json";
import faq from "../../data/en/faq.json";
import graduates from "../../data/en/graduates.json";
import parking from "../../data/en/parking.json";
import prayer from "../../data/en/prayer.json";
import procession from "../../data/en/procession.json";
import seating from "../../data/en/seating-layout.json";
import stations from "../../data/en/stations.json";

/** One overlay per data file, named after the file. */
export const englishOverlays: Record<string, unknown> = {
  "bus-lines.json": busLines,
  "camera-shots.json": cameraShots,
  "campus.json": campus,
  "chapters.json": chapters,
  "colleges.json": colleges,
  "crowd.json": crowd,
  "faq.json": faq,
  "graduates.json": graduates,
  "parking.json": parking,
  "prayer.json": prayer,
  "procession.json": procession,
  "seating-layout.json": seating,
  "stations.json": stations,
};
