// Short names for the parking and bus records the exit panels and the campus scene share.
// Features 18, 20 to 24. Owner: stream 7 (campus, buses and exit).
import type { BusLinesFile, CampusFile, ParkingFile } from "@/contracts/data-files";

export type ParkingLot = ParkingFile["lots"][number];
export type ParkingCategory = ParkingFile["categories"][number];
export type BusLine = BusLinesFile["lines"][number];
export type BusStop = BusLine["stops"][number];
export type ExitPlan = CampusFile["exitPlans"][number];
export type ArrivalPlan = CampusFile["arrivalPlans"][number];
