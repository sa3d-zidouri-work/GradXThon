// The slot registry: which extra panels and which 3D scene each station shows, the title of
// the station's "see it" step that holds them, and the banner some stations open with. Each slot lives in the folder of the stream that
// owns it. Station ids come from data/stations.json.
// Owner: integration.
"use client";

import type { ComponentType } from "react";
import type { StationPanelProps, StationSceneProps } from "@/contracts/scene";
import { BusPanel } from "@/components/exit/BusPanel";
import { ExitPanel } from "@/components/exit/ExitPanel";
import { GatePanel } from "@/components/exit/GatePanel";
import { ParkingPanel } from "@/components/exit/ParkingPanel";
import { PrayerSpots } from "@/components/helper/PrayerSpots";
import { GraduationWishes } from "@/components/procession/GraduationWishes";
import { ProcessionPanel } from "@/components/procession/ProcessionPanel";
import { SeatingPanel } from "@/components/stadium/SeatingPanel";
import { GuestTicketsPanel } from "@/components/tickets/GuestTicketsPanel";
import { lazyStationScene } from "@/three/world/lazy-station-scene";

// 3D scenes load only in the browser, and only when the station's map step comes near.
const SeatingScene = lazyStationScene(() =>
  import("@/three/stadium/SeatingScene").then((module) => module.SeatingScene),
);
const ProcessionScene = lazyStationScene(() =>
  import("@/three/procession/ProcessionScene").then((module) => module.ProcessionScene),
);
const CampusScene = lazyStationScene(() =>
  import("@/three/campus/CampusScene").then((module) => module.CampusScene),
);

export interface StationExtras {
  /** The heading of the station's map step, such as "شاهد مقعدك". */
  title: string;
  panels: ComponentType<StationPanelProps>[];
  scene: ComponentType<StationSceneProps> | null;
  /** Shown right under the station's heading, before its steps. */
  banner?: ComponentType<StationPanelProps>;
}

const noExtras: StationExtras = { title: "", panels: [], scene: null };

const extrasByStationId: Record<string, StationExtras> = {
  invitations: { title: "ادعُ ضيوفك", panels: [GuestTicketsPanel], scene: null },
  parking: { title: "موقفك على الخريطة", panels: [ParkingPanel], scene: CampusScene },
  buses: { title: "حافلتك وخطها", panels: [BusPanel], scene: CampusScene },
  gate: { title: "طريقك إلى البوابة", panels: [GatePanel, PrayerSpots], scene: CampusScene },
  seating: { title: "شاهد مقعدك", panels: [SeatingPanel], scene: SeatingScene },
  procession: {
    title: "عِش لحظة المسيرة",
    panels: [ProcessionPanel],
    scene: ProcessionScene,
    banner: GraduationWishes,
  },
  after: { title: "خطة خروجك", panels: [ExitPanel], scene: CampusScene },
};

export function getStationExtras(stationId: string): StationExtras {
  return extrasByStationId[stationId] ?? noExtras;
}

/** The stations that have a map step, in journey order, for the maps sheet. */
export function stationsWithMaps(stationIds: string[]): { id: string; title: string }[] {
  return stationIds
    .filter((id) => extrasByStationId[id])
    .map((id) => ({ id, title: extrasByStationId[id].title }));
}
