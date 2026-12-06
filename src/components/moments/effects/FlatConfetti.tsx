// Light confetti for phones without WebGL: paper pieces falling on a plain 2D canvas.
// Feature 8 (celebration per station) on the flat device tier.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useEffect, useRef } from "react";
import { between, pickOne, seededRandom } from "./random";

interface FlatConfettiProps {
  count: number;
  seed: number;
  colors: string[];
}

export function FlatConfetti({ count, seed, colors }: FlatConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const random = seededRandom(seed);
    const pieces = Array.from({ length: count }, () => ({
      x: between(random, 0, canvas.width),
      y: between(random, -canvas.height, 0),
      fall: between(random, 120, 260),
      sway: between(random, 0, Math.PI * 2),
      color: pickOne(random, colors),
    }));
    let frame = 0;
    const startedAt = performance.now();
    const draw = (time: number) => {
      const seconds = (time - startedAt) / 1000;
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const piece of pieces) {
        const x = piece.x + Math.sin(seconds * 3 + piece.sway) * 18;
        const y = piece.y + piece.fall * seconds;
        context.fillStyle = piece.color;
        context.fillRect(x, y, 7, 11 * Math.abs(Math.cos(seconds * 4 + piece.sway)) + 2);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [count, seed, colors]);

  return <canvas ref={canvasRef} className="h-full w-full" />;
}
