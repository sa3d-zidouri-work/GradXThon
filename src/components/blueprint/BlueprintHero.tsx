// The picture at the top of the stations that are about a place: a tilted drawing of the
// campus and stadium that the camera sweeps into, then settles on what the station is about
// (the parking lots, your gate, your seat, the stage). A title and a legend say what the
// picture shows. Reduced motion jumps instead.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Graduate, Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { cameraBetween, flightMs, type BlueprintCamera } from "./blueprint-camera";
import { pictureCaption, type PictureStation } from "./blueprint-caption";
import { stationFocus } from "./blueprint-focus";
import { buildShapes } from "./blueprint-shapes";
import { BlueprintHud, updateHud } from "./BlueprintHud";
import { BlueprintWorld } from "./BlueprintWorld";

interface BlueprintHeroProps {
  stationId: PictureStation;
  profile: Profile;
  graduate: Graduate | null;
}

/** The first view starts far out and leaning, then sweeps in: an establishing shot. */
function establishing(target: BlueprintCamera): BlueprintCamera {
  return { ...target, span: target.span * 4, tilt: target.tilt + 16, spin: target.spin - 24 };
}

export function BlueprintHero({ stationId, profile, graduate }: BlueprintHeroProps) {
  const data = getJourneyData();
  const shapes = useMemo(() => buildShapes(data), [data]);
  const focus = useMemo(
    () => stationFocus(data, profile, graduate, stationId),
    [data, profile, graduate, stationId],
  );
  const caption = pictureCaption(stationId);
  const viewRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<BlueprintCamera | null>(null);

  useEffect(() => {
    const target = focus.camera;
    const apply = (camera: BlueprintCamera) => {
      const view = viewRef.current;
      const svg = svgRef.current;
      if (!view || !svg || !worldRef.current || !tiltRef.current) return;
      const scale = Math.min(view.clientWidth, view.clientHeight) / camera.span;
      const { clientWidth, clientHeight } = svg;
      worldRef.current.setAttribute(
        "transform",
        `translate(${clientWidth / 2} ${clientHeight / 2}) scale(${scale}) translate(${-camera.x} ${-camera.y})`,
      );
      svg.style.setProperty("--u", String(1 / scale));
      svg.style.setProperty("--span", String(camera.span));
      tiltRef.current.style.transform = `perspective(1100px) rotateX(${camera.tilt}deg) rotateZ(${camera.spin}deg)`;
      if (hudRef.current) updateHud(hudRef.current, camera, scale, data.campus);
      cameraRef.current = camera;
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = cameraRef.current ?? establishing(target);
    const duration = reduced ? 0 : cameraRef.current ? flightMs(from, target) : 2200;
    const startedAt = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = duration === 0 ? 1 : (now - startedAt) / duration;
      apply(cameraBetween(from, target, t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    const resize = new ResizeObserver(() => cameraRef.current && apply(cameraRef.current));
    if (viewRef.current) resize.observe(viewRef.current);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [focus, data.campus]);

  return (
    <div className="overflow-hidden rounded-3xl border border-line">
      <div
        ref={viewRef}
        className="bp-hero relative h-[min(44vh,330px)] overflow-hidden bg-[#f3efe4] lg:h-[380px]"
      >
        <div ref={tiltRef} className="absolute -inset-[35%] origin-center will-change-transform">
          <svg ref={svgRef} className="size-full" role="img" aria-label={caption.title}>
            <BlueprintWorld
              shapes={shapes}
              focus={focus}
              blocks={data.seating.blocks}
              worldRef={worldRef}
            />
          </svg>
        </div>
        <div aria-hidden="true" className="bp-vignette pointer-events-none absolute inset-0" />
        <p className="pointer-events-none absolute start-3 top-3 rounded-full bg-card/90 px-3.5 py-1.5 text-sm font-bold text-ink shadow-sm backdrop-blur sm:start-4 sm:top-4">
          {caption.title}
        </p>
      </div>
      <BlueprintHud ref={hudRef} legend={caption.legend} />
    </div>
  );
}
