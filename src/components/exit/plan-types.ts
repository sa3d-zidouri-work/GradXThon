// Short names for the parking and bus records the exit panels and the campus scene share.
// Features 20, 21, 24. Owner: stream 7 (campus, buses and exit).
import type { BusLinesFile, ParkingFile } from "@/contracts/data-files";

export type ParkingLot = ParkingFile["lots"][number];
export type ParkingCategory = ParkingFile["categories"][number];
export type BusLine = BusLinesFile["lines"][number];
export type BusStop = BusLine["stops"][number];
