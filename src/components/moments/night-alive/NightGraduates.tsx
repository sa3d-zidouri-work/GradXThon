// The class in the stadium as gowned figures, drawn only while the camera is near enough to
// see them: each graduate appears in their own chair when their group has walked in, rises
// in the engine's line-up order, marches past the stage in college colors and leaves by the
// exit gate, all on the procession timeline (stream 6). Walking figures are drawn only while
// the clock runs at a human pace, so nobody is ever seen rushing. The graduate's own figure is drawn
// apart in gold. Part of "the whole night, alive" (features 10, 14). Owner: stream 4.
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { stepMotion } from "@/three/figures/figure-look";
import type { FigurePose } from "@/three/figures/figure-pose";
import { seatedDrop } from "@/three/figures/figure-shape";
import { GownedCrowd } from "@/three/figures/GownedCrowd";
import { GownedFigure } from "@/three/figures/GownedFigure";
import type { NightAlive } from "./night-alive-sim";
import type { NightClock } from "./night-clock";
import { newYourSpot, placeYou } from "./your-spot";

interface NightGraduatesProps {
  night: NightAlive;
  clock: NightClock;
  /** Draw every n-th graduate (1 = all). */
  stride: number;
}

/** The figures appear when the camera comes this close to the field (meters)... */
const showWithin = 650;
/** ...and step aside again past this distance. */
const hideBeyond = 850;

function useCameraIsClose() {
  const [isClose, setIsClose] = useState(false);
  useFrame(({ camera }) => {
    const distance = camera.position.length();
    if (!isClose && distance < showWithin) setIsClose(true);
    if (isClose && distance > hideBeyond) setIsClose(false);
  });
  return isClose;
}

const you = newYourSpot();

function YourFigure({ night, clock }: Omit<NightGraduatesProps, "stride">) {
  const figure = useRef<Group>(null);
  const route = night.you;
  const walker = route ? night.procession.walkers[route.walkerIndex] : null;
  useFrame(() => {
    if (!figure.current || !route) return;
    placeYou(route, night.procession, clock.moment, you);
    const { lift, rock } = stepMotion(you.walked, you.seated);
    figure.current.visible = you.activity !== null && (you.seated || clock.showsWalkers());
    figure.current.position.set(you.x, you.y + lift - (you.seated ? seatedDrop : 0), you.z);
    figure.current.rotation.set(0, you.heading, rock);
  });
  if (!walker) return null;
  return <GownedFigure ref={figure} highlighted color={walker.color} variant={walker.variant} />;
}

export function NightGraduates({ night, clock, stride }: NightGraduatesProps) {
  const isClose = useCameraIsClose();
  const { procession, seatedAt } = night;
  const yourPosition = procession.yourPlace?.position ?? null;
  const drawn = useMemo(
    () => procession.walkers.filter((_, index) => index % stride === 0),
    [procession, stride],
  );
  const stoleColors = useMemo(() => drawn.map((walker) => walker.color), [drawn]);
  const variants = useMemo(() => drawn.map((walker) => walker.variant), [drawn]);

  const poseFigure = (index: number, pose: FigurePose) => {
    const walker = drawn[index];
    procession.timeline.poseAt(walker, clock.moment, pose);
    const hasArrived = clock.moment >= (seatedAt.get(walker.position) ?? -Infinity);
    const walksTooFast = !pose.seated && !clock.showsWalkers();
    if (!hasArrived || walker.position === yourPosition || walksTooFast) pose.visible = false;
  };

  return (
    <group>
      {isClose && (
        <GownedCrowd
          count={drawn.length}
          stoleColors={stoleColors}
          variants={variants}
          poseFigure={poseFigure}
        />
      )}
      {isClose && <YourFigure night={night} clock={clock} />}
    </group>
  );
}
