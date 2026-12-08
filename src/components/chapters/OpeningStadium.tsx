// The live 3D stadium of the opening, "the stadium finds you": dark at first, the floodlights
// switch on mast by mast, the show starts, a follow spot sweeps the chairs and stops on the
// graduate's own, a light pillar rises from it and the screens show their name. When an
// opening clip exists it plays first and ends on the wide shot, where this picks up. Names
// come from the data in the chosen language.
// Feature 34. Owner: stream 8 (chapters and card objects).
"use client";

import { useMemo } from "react";
import type { DeviceTier, Vec3 } from "@/contracts/scene";
import { useJourneyData } from "@/i18n/use-journey-data";
import { Stadium } from "@/three/stadium/Stadium";
import { Surroundings } from "@/three/stadium/Surroundings";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { DarkStart } from "./opening/DarkStart";
import { MastFlares } from "./opening/MastFlares";
import { lightingAt, openingCues, spotPath } from "./opening/opening-script";
import { RisingPillar } from "./opening/RisingPillar";
import { SeatSpotlight } from "./opening/SeatSpotlight";
import { ShowCamera } from "./opening/ShowCamera";
import type { OpeningGuest } from "./opening/use-opening-guest";

/** The camera shot in data/camera-shots.json that the opening clip must end on. */
const openingShotId = "overview";

/** How high above the stage the follow spot hangs, in meters. */
const spotHeight = 26;

interface OpeningStadiumProps {
  tier: Exclude<DeviceTier, "flat">;
  guest: OpeningGuest;
  /** The last cue passed (see use-show-moment). */
  moment: number;
  secondsNow: () => number;
  onFirstFrame: () => void;
  /** Holds the last frame while the opening fades out, so the fade stays smooth. */
  isPaused: boolean;
}

export function OpeningStadium(props: OpeningStadiumProps) {
  const { tier, guest, moment, secondsNow, onFirstFrame, isPaused } = props;
  const data = useJourneyData();
  const shot = getCameraShot(data, openingShotId);
  const { stage } = data.seating;
  const isFound = moment >= openingCues.seatFound;
  const { x, z } = guest.seat;
  const seat = useMemo((): [number, number] => [x, z], [x, z]);
  const stageFront = stage.center[0] + stage.depth / 2;
  const path = useMemo(() => spotPath(seat, stageFront), [seat, stageFront]);
  const spotSource: Vec3 = [stage.center[0] + 4, spotHeight, stage.center[1]];

  return (
    <WorldCanvas
      shot={shot}
      tier={tier}
      isPaused={isPaused}
      lighting={lightingAt(moment)}
      isShow
      coversPage
    >
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={isFound ? guest.collegeCode : undefined}
        screenMessage={isFound ? guest.words.screen : undefined}
      />
      <DarkStart secondsNow={secondsNow} />
      <MastFlares secondsNow={secondsNow} />
      <SeatSpotlight
        path={path}
        source={spotSource}
        secondsNow={secondsNow}
        castLight={tier === "full"}
      />
      {isFound && <RisingPillar seat={seat} secondsNow={secondsNow} />}
      <ShowCamera seat={seat} secondsNow={secondsNow} onFirstFrame={onFirstFrame} />
    </WorldCanvas>
  );
}
