// The progress bar as the stadium's own running track: the 11 stations are markers on the lap,
// the gold line is how far the graduate has come, the runner in college colors sits at today's
// station, and the field in the middle holds the countdown. Tap a marker to jump to it. Its
// labels are in Arabic or English.
// Features 5 and 6. Owner: stream 3 (app shell and cards).
"use client";

import { motion, useReducedMotionConfig, useSpring, useTransform } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { StrideTrail } from "@/components/moments/StrideTrail";
import type { StationView } from "@/contracts/engine";
import { useT } from "@/i18n/use-t";
import { CapIcon } from "./icons";
import { TrackMarker } from "./TrackMarker";
import { TrackShape } from "./TrackShape";
import { lapPath, lapProgress, pointOnTrack, trackBox } from "./track-geometry";

/** The runner rides just inside the lane, so it never hides a marker. */
const runnerLane = -27;

interface RunningTrackProps {
  stations: StationView[];
  selectedId: string;
  updatedIds: Set<string>;
  onSelect: (stationId: string) => void;
  /** Shown on the field: the countdown. */
  children: ReactNode;
}

export function RunningTrack(props: RunningTrackProps) {
  const { stations, selectedId, updatedIds, onSelect, children } = props;
  const reduceMotion = useReducedMotionConfig();
  const t = useT();
  const progress = lapProgress(stations);
  const lapDone = useSpring(progress, { stiffness: 50, damping: 16 });
  const runnerLeft = useTransform(
    lapDone,
    (fraction) => `${(pointOnTrack(fraction, runnerLane).x / trackBox.width) * 100}%`,
  );
  const runnerTop = useTransform(
    lapDone,
    (fraction) => `${(pointOnTrack(fraction, runnerLane).y / trackBox.height) * 100}%`,
  );

  useEffect(() => {
    if (reduceMotion) lapDone.jump(progress);
    else lapDone.set(progress);
  }, [lapDone, progress, reduceMotion]);

  return (
    <div
      data-running-track
      className="relative mx-auto aspect-[400/210] w-full max-w-[min(30rem,var(--track-fit,30rem))]"
    >
      <TrackShape className="absolute inset-0 size-full drop-shadow-[0_18px_36px_rgb(0_0_0/0.45)]">
        <motion.path
          d={lapPath()}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={5}
          strokeLinecap="round"
          style={{ pathLength: lapDone }}
        />
        <StrideTrail
          selectedIndex={stations.findIndex((station) => station.id === selectedId)}
          count={stations.length}
        />
      </TrackShape>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-white">
        {children}
      </div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute flex size-7 -translate-x-1/2 -translate-y-1/2 animate-float items-center justify-center rounded-full border-2 border-white bg-college text-white shadow-lg shadow-black/40 sm:size-8"
        style={{ left: runnerLeft, top: runnerTop }}
      >
        <CapIcon className="size-4" />
      </motion.div>

      <nav aria-label={t("shell.journeyStations")} className="absolute inset-0">
        {stations.map((station, index) => (
          <TrackMarker
            key={station.id}
            station={station}
            index={index}
            count={stations.length}
            isSelected={station.id === selectedId}
            isUpdated={updatedIds.has(station.id)}
            onSelect={onSelect}
          />
        ))}
      </nav>
    </div>
  );
}
