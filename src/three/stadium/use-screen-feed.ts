// One live screen feed shared by every stadium screen. It repaints a few times a second so
// the screens look like they are playing video; on the lite tier it paints once.
// Features 17 and 45. Owner: stream 5 (3D stadium and world).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type { CanvasTexture } from "three";
import type { ScreenMessage } from "./screen-feed";
import { ScreenFeedTexture } from "./screen-feed-texture";

const framesPerSecond = 8;

export function useScreenFeed(message: ScreenMessage, animate: boolean): CanvasTexture {
  const feed = useMemo(() => new ScreenFeedTexture(), []);

  const { title, name, subtitle } = message;
  useEffect(() => {
    const current = { title, name, subtitle };
    feed.paint(current);
    // The Arabic web font may still be loading on the first paint.
    document.fonts?.ready.then(() => feed.paint(current));
  }, [feed, title, name, subtitle]);

  useEffect(() => () => feed.dispose(), [feed]);

  useFrame(({ clock }) => {
    if (animate) feed.tick(message, clock.getElapsedTime(), framesPerSecond);
  });

  return feed.texture;
}
