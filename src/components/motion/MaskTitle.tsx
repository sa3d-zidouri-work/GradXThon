// A title whose words rise out of a mask one after another, like the presentation's title
// slide. The words stay whole (Arabic letters keep joining) and the spaces stay real, so the
// heading reads and wraps exactly as plain text. Calm (reduced motion or easy-read) shows the
// text as it is.
// Features 1 and 4 (start screen and station card titles). Owner: motion thread.
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { Fragment } from "react";
import { maskRise } from "./motion-curves";

const wordStep = 0.09;
const closed = "inset(0% 0% 100% 0%)";
const open = "inset(-25% -10% -25% -10%)";

interface MaskTitleProps {
  text: string;
  /** Seconds before the first word starts. */
  delay?: number;
}

export function MaskTitle({ text, delay = 0 }: MaskTitleProps) {
  const isCalm = useReducedMotionConfig() ?? false;
  if (isCalm) return text;

  return text.split(" ").map((word, index) => (
    <Fragment key={`${index}-${word}`}>
      {index > 0 && " "}
      <motion.span
        className="inline-block"
        initial={{ clipPath: closed, y: "0.55em" }}
        animate={{ clipPath: open, y: "0em" }}
        transition={{ duration: 1.1, ease: maskRise, delay: delay + index * wordStep }}
      >
        {word}
      </motion.span>
    </Fragment>
  ));
}
