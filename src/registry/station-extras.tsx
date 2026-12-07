// The slot registry: which extra panels and which 3D scene each station shows, and the title of
// the station's "see it" step that holds them. Each slot lives in the folder of the stream that
// owns it. Station ids come from data/stations.json.
// Owner: integration.
"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ChapterId } from "@/components/ceremony/ceremony-chapters";
import type { StationPanelProps, StationSceneProps } from "@/contracts/scene";
import { BusPanel } from "@/components/exit/BusPanel";
import { ExitPanel } from "@/components/exit/ExitPanel";
import { GatePanel } from "@/components/exit/GatePanel";
import { ParkingPanel } from "@/components/exit/ParkingPanel";
import { PrayerTimesCard } from "@/components/helper/PrayerTimesCard";
import { CertificatePanel } from "@/components/procession/CertificatePanel";
import { SeatingPanel } from "@/components/stadium/SeatingPanel";

// 3D scenes load only in the browser and only when their station is on screen.
const CampusScene = dynamic(
  () => import("@/three/campus/CampusScene").then((module) => module.CampusScene),
  { ssr: false },
);

export interface StationExtras {
  /** The heading of the station's map step, such as "شاهد مقعدك". */
  title: string;
  panels: ComponentType<StationPanelProps>[];
  scene: ComponentType<StationSceneProps> | null;
  /** What opens the station page: the flying campus map, the door into ceremony night, or nothing. */
  hero: StationHero | null;
}

/** The ceremony-night chapter a station opens on, with the words on its door. */
export type StationHero =
  { kind: "map" } | { kind: "night"; chapter: ChapterId; title: string; line: string };

const noExtras: StationExtras = { title: "", panels: [], scene: null, hero: null };
const map: StationHero = { kind: "map" };

const extrasByStationId: Record<string, StationExtras> = {
  rehearsal: { title: "", panels: [], scene: null, hero: map },
  parking: { title: "موقفك على الخريطة", panels: [ParkingPanel], scene: CampusScene, hero: map },
  buses: { title: "حافلتك وخطها", panels: [BusPanel], scene: CampusScene, hero: map },
  gate: {
    title: "طريقك إلى البوابة",
    panels: [GatePanel, PrayerTimesCard],
    scene: CampusScene,
    hero: map,
  },
  seating: {
    title: "مقعدك في الحفل",
    panels: [SeatingPanel],
    scene: null,
    hero: {
      kind: "night",
      chapter: "zone",
      title: "شاهد مقعدك في ليلة الحفل",
      line: "منطقة كليتك تتوهّج، ثم مقعدك، ثم خط ذهبي من بوابتك حتى كرسيك.",
    },
  },
  certificate: {
    title: "موعدك في المسيرة",
    panels: [CertificatePanel],
    scene: null,
    hero: {
      kind: "night",
      chapter: "march",
      title: "عِش المسيرة ولحظتك على المنصة",
      line: "الدفعة كلها تمشي بالترتيب الرسمي، وأنت المتوهّج بالذهبي حتى يظهر اسمك على الشاشات.",
    },
  },
  after: { title: "خطة خروجك", panels: [ExitPanel], scene: CampusScene, hero: map },
};

export function getStationExtras(stationId: string): StationExtras {
  return extrasByStationId[stationId] ?? noExtras;
}

/** The stations that have a map step, in journey order, for the maps sheet. */
export function stationsWithMaps(stationIds: string[]): { id: string; title: string }[] {
  return stationIds
    .filter((id) => extrasByStationId[id]?.title)
    .map((id) => ({ id, title: extrasByStationId[id].title }));
}
