// The KFUPM stadium (Building 36) as a miniature model: track and field, the oval bowl with
// "KFUPM" in its seats and guests filling it, the main stand, floodlights, the stage
// with its screens and beams, the twelve field screens, the gates and every graduate chair.
// Field, stage, screens, gates and seat blocks come from data/seating-layout.json, the VIP and
// faculty chairs from data/official-seats.json; how bright and full it is comes from the
// WorldCanvas settings (the living clock). Each part can lift apart with its name and click
// back together (moments/living-model).
// Features 11, 17 and 44. Owner: stream 5 (3D stadium and world).
"use client";

import type { Vector3 } from "three";
import { modelParts } from "@/components/moments/living-model/living-model";
import { ModelPartGroup } from "@/components/moments/living-model/ModelPartGroup";
import type { JourneyData } from "@/contracts/domain";
import { useT } from "@/i18n/use-t";
import { MainStand } from "@/three/parts/main-stand/MainStand";
import { useWorldSettings } from "@/three/world/world-settings";
import { FieldAndTrack } from "./FieldAndTrack";
import { FieldScreens } from "./FieldScreens";
import { Floodlights } from "./Floodlights";
import { Gates } from "./Gates";
import { OfficialSeats } from "./OfficialSeats";
import type { ScreenMessage } from "./screen-feed";
import { SeatBlocks } from "./SeatBlocks";
import type { SeatSpot } from "./seat-layout";
import { Stage } from "./Stage";
import { StageBeams } from "./StageBeams";
import { StandCrowd } from "./StandCrowd";
import { StandsBowl } from "./StandsBowl";
import { useScreenFeed } from "./use-screen-feed";

interface StadiumProps {
  data: JourneyData;
  /** College whose chairs glow (the graduate's own). */
  highlightCollegeCode?: string;
  /** Gate whose arch glows gold (the one on the graduate's card). */
  highlightGateId?: number;
  /** What the screens show; the class title by default. */
  screenMessage?: ScreenMessage;
  onSeatTap?: (seat: SeatSpot) => void;
  /** The chair under the mouse (null when it leaves), with the pointer's spot on the canvas. */
  onSeatHover?: (seat: SeatSpot | null, pointer: { x: number; y: number }) => void;
  onStandTap?: (point: Vector3) => void;
}

export function Stadium({
  data,
  highlightCollegeCode,
  highlightGateId,
  screenMessage,
  onSeatTap,
  onSeatHover,
  onStandTap,
}: StadiumProps) {
  const { tier, lighting } = useWorldSettings();
  const isFull = tier === "full";
  const { field, stage, screens, gates, blocks } = data.seating;
  const t = useT();
  const classTitle = { title: t("three.classCeremony", { batch: data.meta.batch }) };
  const screenTexture = useScreenFeed(screenMessage ?? classTitle, isFull);
  const trussX = stage.center[0] - stage.depth / 2 + 1.5;

  const parts = modelParts(data.seating);

  // Each part can lift apart and click back ("the stadium as a living model").
  return (
    <group>
      <ModelPartGroup part={parts.field}>
        <FieldAndTrack field={field} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.stands}>
        <StandsBowl onStandTap={onStandTap} />
        <StandCrowd level={lighting.crowd} spacing={isFull ? 0.6 : 1.2} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.mainStand}>
        <MainStand nightGlow={lighting.night} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.masts}>
        <Floodlights brightness={lighting.night} castLight={isFull} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.stage}>
        <Stage
          stage={stage}
          screenTexture={screenTexture}
          showLevel={lighting.show}
          batch={data.meta.batch}
        />
        <StageBeams
          origin={[trussX, 13, stage.center[1]]}
          spread={stage.width}
          beamCount={isFull ? 8 : 4}
          level={lighting.show * lighting.night}
        />
        <FieldScreens screens={screens} texture={screenTexture} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.gates}>
        <Gates gates={gates} highlightGateId={highlightGateId} nightGlow={lighting.night} />
      </ModelPartGroup>
      <ModelPartGroup part={parts.seats}>
        <SeatBlocks
          blocks={blocks}
          colleges={data.colleges}
          highlightCollegeCode={highlightCollegeCode}
          onSeatTap={onSeatTap}
          onSeatHover={onSeatHover}
        />
      </ModelPartGroup>
      <ModelPartGroup part={parts.officials}>
        <OfficialSeats />
      </ModelPartGroup>
    </group>
  );
}
