// Which miniature stands on which station card, by the station ids in data/stations.json.
// A station without an entry simply shows no object. Feature 40.
// Owner: stream 8 (chapters and card objects).
import type { ComponentType, ReactElement } from "react";
import { DeskCalendar } from "./models/DeskCalendar";
import { Envelope } from "./models/Envelope";
import { Fireworks } from "./models/Fireworks";
import { Floodlight } from "./models/Floodlight";
import { GraduateInGown } from "./models/GraduateInGown";
import { GraduateList } from "./models/GraduateList";
import { MarchCarpet } from "./models/MarchCarpet";
import type { ModelProps } from "./models/model-props";
import { ParkedCar } from "./models/ParkedCar";
import { SeatRows } from "./models/SeatRows";
import { ShuttleBus } from "./models/ShuttleBus";
import { StadiumGate } from "./models/StadiumGate";

const modelByStationId: Record<string, ComponentType<ModelProps>> = {
  "graduation-status": GraduateList,
  "gown-schedule": DeskCalendar,
  "gown-pickup": GraduateInGown,
  invitations: Envelope,
  rehearsal: Floodlight,
  parking: ParkedCar,
  buses: ShuttleBus,
  gate: StadiumGate,
  seating: SeatRows,
  procession: MarchCarpet,
  after: Fireworks,
};

export function hasObjectModel(stationId: string): boolean {
  return stationId in modelByStationId;
}

/** The station's miniature, drawn in the graduate's color; null for a station without one. */
export function renderObjectModel(stationId: string, accent: string): ReactElement | null {
  const Model = modelByStationId[stationId];
  return Model ? <Model accent={accent} /> : null;
}
