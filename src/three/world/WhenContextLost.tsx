// Tells a scene when the browser takes its 3D drawing away (the graphics chip was reset or ran
// out of memory), so the scene can carry on another way instead of showing a black box.
// Place it inside a WorldCanvas. Feature 28 (works on every device). Owner: stream 5.
"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useEffectEvent } from "react";

export function WhenContextLost({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  const lost = useEffectEvent(onLost);
  useEffect(() => {
    const handle = () => lost();
    canvas.addEventListener("webglcontextlost", handle);
    return () => canvas.removeEventListener("webglcontextlost", handle);
  }, [canvas]);
  return null;
}
