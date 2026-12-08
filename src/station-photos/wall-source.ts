// The one place that says where the class wall's posts come from. Today it is the sample
// album of fictional graduates; to go live, write a WallSource that reads the university's
// storage (docs/station-snapshots.md shows the table it needs) and export it here instead.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { sampleWall } from "./sample-wall";
import type { WallSource } from "./types";

export const classWall: WallSource = sampleWall;

/** True while the wall shows sample posts, so the screen can say they are not real people. */
export const wallIsSample = classWall === sampleWall;
