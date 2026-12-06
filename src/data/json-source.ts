// The data source used today: the JSON files in /data, checked against the contracts.
// A wrong or missing field stops the app with a clear message instead of a broken screen.
// Owner: integration.
import type { z } from "zod";
import {
  busLinesFileSchema,
  cameraShotsFileSchema,
  campusFileSchema,
  chaptersFileSchema,
  collegesFileSchema,
  crowdFileSchema,
  faqFileSchema,
  graduatesFileSchema,
  parkingFileSchema,
  prayerFileSchema,
  processionFileSchema,
  seatingLayoutFileSchema,
  stationsFileSchema,
} from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import busLinesJson from "../../data/bus-lines.json";
import cameraShotsJson from "../../data/camera-shots.json";
import campusJson from "../../data/campus.json";
import chaptersJson from "../../data/chapters.json";
import collegesJson from "../../data/colleges.json";
import crowdJson from "../../data/crowd.json";
import faqJson from "../../data/faq.json";
import graduatesJson from "../../data/graduates.json";
import parkingJson from "../../data/parking.json";
import prayerJson from "../../data/prayer.json";
import processionJson from "../../data/procession.json";
import seatingJson from "../../data/seating-layout.json";
import stationsJson from "../../data/stations.json";
import { normalizeGraduate, normalizeMeta, normalizeStation } from "./normalize";
import type { JourneyDataSource } from "./source";

function check<T>(fileName: string, schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new Error(`data/${fileName} does not match its contract:\n${result.error.message}`);
  }
  return result.data;
}

export const jsonDataSource: JourneyDataSource = {
  load(): JourneyData {
    const stationsFile = check("stations.json", stationsFileSchema, stationsJson);
    const meta = normalizeMeta(stationsFile.meta);
    return {
      meta,
      stations: stationsFile.stations
        .map((record) => normalizeStation(record, meta.timeZone))
        .sort((a, b) => a.order - b.order),
      graduates: check("graduates.json", graduatesFileSchema, graduatesJson).map(normalizeGraduate),
      colleges: check("colleges.json", collegesFileSchema, collegesJson).colleges,
      seating: check("seating-layout.json", seatingLayoutFileSchema, seatingJson),
      procession: check("procession.json", processionFileSchema, processionJson),
      parking: check("parking.json", parkingFileSchema, parkingJson),
      busLines: check("bus-lines.json", busLinesFileSchema, busLinesJson),
      campus: check("campus.json", campusFileSchema, campusJson),
      prayer: check("prayer.json", prayerFileSchema, prayerJson),
      crowd: check("crowd.json", crowdFileSchema, crowdJson),
      faq: check("faq.json", faqFileSchema, faqJson),
      chapters: check("chapters.json", chaptersFileSchema, chaptersJson),
      cameraShots: check("camera-shots.json", cameraShotsFileSchema, cameraShotsJson),
    };
  },
};
