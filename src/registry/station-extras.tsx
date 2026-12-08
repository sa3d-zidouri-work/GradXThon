// The slot registry: which extra panels and which 3D scene each station shows, the title of
// the station's "see it" step that holds them (a message key, so it reads in Arabic and
// English), and the banner some stations open with. Each slot lives in the folder of the
// stream that owns it. Station ids come from data/stations.json.
// Owner: integration.
"use client";

import type { ComponentType } from "react";
import type { StationPanelProps, StationSceneProps } from "@/contracts/scene";
import { BusPanel } from "@/components/exit/BusPanel";
import { ExitPanel } from "@/components/exit/ExitPanel";
import { GatePanel } from "@/components/exit/GatePanel";
import { ParkingPanel } from "@/components/exit/ParkingPanel";
import { PrayerSpots } from "@/components/helper/PrayerSpots";
import { MyPhotosTeaser } from "@/components/photos/MyPhotosTeaser";
import { GraduationWishes } from "@/components/procession/GraduationWishes";
import { ProcessionPanel } from "@/components/procession/ProcessionPanel";
import { SeatingPanel } from "@/components/stadium/SeatingPanel";
import { GuestTicketsPanel } from "@/components/tickets/GuestTicketsPanel";
import type { MessageKey } from "@/i18n/messages";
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
  /** The message key of the station's map step heading, such as "registry.seeSeat". */
  title: MessageKey | "";
  panels: ComponentType<StationPanelProps>[];
  scene: ComponentType<StationSceneProps> | null;
  /** Shown right under the station's heading, before its steps. */
  banner?: ComponentType<StationPanelProps>;
}

const noExtras: StationExtras = { title: "", panels: [], scene: null };

const extrasByStationId: Record<string, StationExtras> = {
  invitations: { title: "registry.inviteGuests", panels: [GuestTicketsPanel], scene: null },
  parking: { title: "registry.parkingOnMap", panels: [ParkingPanel], scene: CampusScene },
  buses: { title: "registry.busAndLine", panels: [BusPanel], scene: CampusScene },
  gate: { title: "registry.wayToGate", panels: [GatePanel, PrayerSpots], scene: CampusScene },
  seating: { title: "registry.seeSeat", panels: [SeatingPanel], scene: SeatingScene },
  procession: {
    title: "registry.liveProcession",
    panels: [ProcessionPanel],
    scene: ProcessionScene,
    banner: GraduationWishes,
  },
  after: { title: "registry.exitPlan", panels: [ExitPanel, MyPhotosTeaser], scene: CampusScene },
};

export function getStationExtras(stationId: string): StationExtras {
  return extrasByStationId[stationId] ?? noExtras;
}

/** The stations that have a map step, in journey order, for the maps sheet. */
export function stationsWithMaps(stationIds: string[]): { id: string; title: MessageKey | "" }[] {
  return stationIds
    .filter((id) => extrasByStationId[id])
    .map((id) => ({ id, title: extrasByStationId[id].title }));
}
