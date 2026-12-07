// The list of detailed landmark parts the showroom (/parts) can show: the name and a one-line
// note (message keys, in Arabic and English), the camera shot that frames each part, and
// whether it is shown in place in the night stadium (the VIP and faculty seats only make
// sense there).
// Detailed 3D landmark parts (features 11, 17, 24). Owner: landmark parts (src/three/parts).
import type { CameraShot } from "@/contracts/scene";
import type { MessageKey } from "@/i18n/messages";

export type PartId = "stage" | "mast" | "gate" | "bus" | "seats" | "stadium";

export interface CatalogPart {
  id: PartId;
  name: MessageKey;
  note: MessageKey;
  shot: CameraShot;
  inStadium?: boolean;
}

export const partsCatalog: CatalogPart[] = [
  {
    id: "stage",
    name: "three.partStage",
    note: "three.partStageNote",
    shot: { id: "part-stage", position: [34, 13, 30], target: [-2, 5.5, 0], fov: 45 },
  },
  {
    id: "mast",
    name: "three.partMast",
    note: "three.partMastNote",
    shot: { id: "part-mast", position: [38, 26, 44], target: [0, 17, 0], fov: 50 },
  },
  {
    id: "gate",
    name: "three.partGate",
    note: "three.partGateNote",
    shot: { id: "part-gate", position: [-14, 8, -18], target: [0, 4, 1], fov: 45 },
  },
  {
    id: "bus",
    name: "three.partBus",
    note: "three.partBusNote",
    shot: { id: "part-bus", position: [10, 5, 12], target: [0, 1.6, 0], fov: 45 },
  },
  {
    id: "seats",
    name: "three.partSeats",
    note: "three.partSeatsNote",
    shot: { id: "part-seats", position: [-16, 9, 30], target: [-42, 1, 4], fov: 50 },
    inStadium: true,
  },
  {
    id: "stadium",
    name: "three.partStadium",
    note: "three.partStadiumNote",
    shot: { id: "part-stadium", position: [45, 52, -88], target: [-18, 0, 4], fov: 50 },
    inStadium: true,
  },
];
