// The slot registry: which extra panels and which 3D scene each station shows. Each slot
// lives in the folder of the stream that owns it, so streams fill their own files and this
// map never needs to change. Station ids come from data/stations.json.
// Owner: integration.
"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { StationPanelProps, StationSceneProps } from "@/contracts/scene";
import { BusPanel } from "@/components/exit/BusPanel";
import { ExitPanel } from "@/components/exit/ExitPanel";
import { GatePanel } from "@/components/exit/GatePanel";
import { ParkingPanel } from "@/components/exit/ParkingPanel";
import { PrayerTimesCard } from "@/components/helper/PrayerTimesCard";
import { CertificatePanel } from "@/components/procession/CertificatePanel";
import { SeatingPanel } from "@/components/stadium/SeatingPanel";
import { GuestTicketsPanel } from "@/components/tickets/GuestTicketsPanel";

// 3D scenes load only in the browser and only when their station is on screen.
const SeatingScene = dynamic(
  () => import("@/three/stadium/SeatingScene").then((module) => module.SeatingScene),
  { ssr: false },
);
const ProcessionScene = dynamic(
  () => import("@/three/procession/ProcessionScene").then((module) => module.ProcessionScene),
  { ssr: false },
);
const CampusScene = dynamic(
  () => import("@/three/campus/CampusScene").then((module) => module.CampusScene),
  { ssr: false },
);

export interface StationExtras {
  panels: ComponentType<StationPanelProps>[];
  scene: ComponentType<StationSceneProps> | null;
}

const noExtras: StationExtras = { panels: [], scene: null };

const extrasByStationId: Record<string, StationExtras> = {
  invitations: { panels: [GuestTicketsPanel], scene: null },
  parking: { panels: [ParkingPanel], scene: CampusScene },
  buses: { panels: [BusPanel], scene: CampusScene },
  gate: { panels: [GatePanel, PrayerTimesCard], scene: CampusScene },
  seating: { panels: [SeatingPanel], scene: SeatingScene },
  certificate: { panels: [CertificatePanel], scene: ProcessionScene },
  after: { panels: [ExitPanel], scene: CampusScene },
};

export function getStationExtras(stationId: string): StationExtras {
  return extrasByStationId[stationId] ?? noExtras;
}
