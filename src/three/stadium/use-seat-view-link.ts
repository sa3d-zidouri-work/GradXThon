// Opens a seat view straight from the address: "/#seat-view=CCM-MB" shows the view from the
// middle of that seat zone, full screen. Family links and the seat-view pre-render script
// use it. The link is read once and then removed from the address. Features 12 and 29.
// Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect } from "react";
import type { JourneyData } from "@/contracts/domain";
import { seatPosition, type SeatSpot, zoneOf } from "./seat-layout";
import { chairViewShot } from "./seat-view";
import { seatViewLinkKey } from "./seat-view-images";
import { useStadiumView } from "./stadium-view-store";

export function useSeatViewLink(
  data: JourneyData,
  mySeat: SeatSpot | null,
  setExpanded: (expanded: boolean) => void,
) {
  const showView = useStadiumView((state) => state.showView);
  const myBlockId = mySeat?.blockId;
  const myRow = mySeat?.row;
  const myNumber = mySeat?.number;

  useEffect(() => {
    const zone = new URLSearchParams(window.location.hash.slice(1)).get(seatViewLinkKey);
    const block = zone && data.seating.blocks.find((candidate) => zoneOf(candidate.id) === zone);
    if (!block) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const row = Math.ceil(block.rows / 2);
    const number = Math.ceil(block.seatsPerRow / 2);
    const [x, z] = seatPosition(block, row, number);
    const seat = { blockId: block.id, collegeCode: block.collegeCode, row, number, x, z };
    const isYours = myBlockId === block.id && myRow === row && myNumber === number;
    const place = { kind: "chair" as const, blockId: block.id, row, number, isYours };
    showView(chairViewShot(seat, data.seating.stage), place);
    setExpanded(true);
  }, [data, myBlockId, myRow, myNumber, showView, setExpanded]);
}
