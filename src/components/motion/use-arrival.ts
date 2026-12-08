// Brings a block into view the way the presentation brings in each line: it rises out of a soft
// blur ("rise"), or opens like a camera shutter ("iris", for 3D scenes, where blur would cost
// too much). It starts just before the block scrolls in and waits its turn in the page's arrival
// queue. When it settles, the blur is removed entirely, so pop-ups inside still cover the whole
// screen. Calm (reduced motion or easy-read) shows the block at once.
// Features 4 and 7 (the card, its motion). Owner: motion thread.
"use client";

import { useAnimate, useInView } from "motion/react";
import { useEffect, type CSSProperties } from "react";
import { pageArrivals } from "./arrival-queue";
import { glide } from "./motion-curves";

const arrivals = {
  rise: {
    from: { opacity: 0, transform: "translateY(26px)", filter: "blur(10px)" },
    keyframes: { opacity: [0, 1], y: [26, 0], filter: ["blur(10px)", "blur(0px)"] },
    duration: 0.9,
  },
  iris: {
    from: { opacity: 0.85, transform: "scale(0.98)", clipPath: "inset(4% 5% 4% 5% round 1.5rem)" },
    keyframes: {
      opacity: [0.85, 1],
      scale: [0.98, 1],
      clipPath: ["inset(4% 5% 4% 5% round 1.5rem)", "inset(0% 0% 0% 0% round 1rem)"],
    },
    duration: 0.9,
  },
};

export type ArrivalLook = keyof typeof arrivals;

/** The style a block waits in before it arrives; nothing when calm. */
export function arrivalStartStyle(look: ArrivalLook, calm: boolean): CSSProperties | undefined {
  return calm ? undefined : arrivals[look].from;
}

/** Returns the ref for the block; the block arrives once, the first time it nears the screen. */
export function useArrival<Element extends HTMLElement>(look: ArrivalLook, calm: boolean) {
  const [scope, animate] = useAnimate<Element>();
  const isNear = useInView(scope, { once: true, margin: "0px 0px 20% 0px" });

  useEffect(() => {
    const block = scope.current;
    if (!isNear || calm || !block) return;
    const { keyframes, duration } = arrivals[look];
    const delay = pageArrivals(performance.now() / 1000);
    const arrival = animate(block, keyframes, { duration, delay, ease: glide });
    const settle = () => block.style.removeProperty("filter");
    arrival.then(settle);
    return () => {
      arrival.complete();
      settle();
    };
  }, [isNear, calm, look, animate, scope]);

  return scope;
}
