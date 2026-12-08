// Everything inside the seating station's 3D canvas: the stadium on its own ground, the
// graduate's light pillar and gold walk from their gate to their chair, taps on chairs (a
// two-step dive) or stands that open a seat view, and, on the overview, a slow drift and an
// outline around the college block under the mouse.
// Features 12 and 13. Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect } from "react";
import type { Vector3 } from "three";
import type { JourneyData } from "@/contracts/domain";
import type { DeviceTier } from "@/contracts/scene";
import { getCameraShot } from "@/three/world/camera-shots";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { useBlockHover } from "./block-hover-store";
import { BlockOutline } from "./BlockOutline";
import { LightPillar } from "./LightPillar";
import type { ScreenMessage } from "./screen-feed";
import type { SeatSpot } from "./seat-layout";
import { chairViewShot, standViewShot } from "./seat-view";
import { SeatRouteLine } from "./SeatRouteLine";
import { Stadium } from "./Stadium";
import { useStadiumView } from "./stadium-view-store";
import { Surroundings } from "./Surroundings";
import { useSeatDive } from "./use-seat-dive";

interface SeatingWorldProps {
  data: JourneyData;
  tier: DeviceTier;
  collegeCode: string;
  gateId?: number;
  mySeat: SeatSpot | null;
  screenMessage?: ScreenMessage;
}

export function SeatingWorld({
  data,
  tier,
  collegeCode,
  gateId,
  mySeat,
  screenMessage,
}: SeatingWorldProps) {
  const view = useStadiumView((state) => state.view);
  const place = useStadiumView((state) => state.place);
  const showView = useStadiumView((state) => state.showView);
  const { stage } = data.seating;
  const sittingInMySeat = place?.kind === "chair" && place.isYours;
  const setHover = useBlockHover((state) => state.setHover);
  const isHovering = useBlockHover((state) => state.hover !== null);
  const dive = useSeatDive(data.seating.blocks);

  // Block outlines belong to the overview: a seat view starts clean.
  useEffect(() => setHover(null), [view, setHover]);
  const hoverSeat = (seat: SeatSpot | null, pointer: { x: number; y: number }) =>
    setHover(seat ? { blockId: seat.blockId, ...pointer } : null);

  const openChair = (seat: SeatSpot) => {
    const isYours =
      mySeat !== null &&
      seat.blockId === mySeat.blockId &&
      seat.row === mySeat.row &&
      seat.number === mySeat.number;
    const { blockId, row, number } = seat;
    dive(chairViewShot(seat, stage), { kind: "chair", blockId, row, number, isYours }, blockId);
  };

  const openStand = (point: Vector3) => {
    showView(standViewShot([point.x, point.y, point.z], stage), { kind: "stand" });
  };

  return (
    <WorldCanvas
      shot={getCameraShot(data, "seating")}
      tier={tier}
      view={view}
      idleOrbit={!isHovering}
    >
      <Surroundings />
      <Stadium
        data={data}
        highlightCollegeCode={collegeCode}
        highlightGateId={gateId}
        screenMessage={screenMessage}
        onSeatTap={openChair}
        onSeatHover={view ? undefined : hoverSeat}
        onStandTap={openStand}
      />
      {!view && <BlockOutline blocks={data.seating.blocks} />}
      {mySeat && !view && <SeatRouteLine data={data} gateId={gateId} seat={mySeat} />}
      {mySeat && !sittingInMySeat && <LightPillar position={[mySeat.x, mySeat.z]} />}
    </WorldCanvas>
  );
}
