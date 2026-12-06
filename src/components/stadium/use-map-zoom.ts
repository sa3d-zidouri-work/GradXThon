// Zoom and pan for the 2D stadium map: drag to move, pinch or scroll to zoom, plus buttons.
// It only changes the SVG viewBox, so the map stays sharp at every size. Feature 9.
// Owner: stream 5 (3D stadium and world).
"use client";

import { type PointerEvent, type WheelEvent, useRef, useState } from "react";

export interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

const smallestWidth = 20;

export function useMapZoom(home: ViewBox) {
  const [box, setBox] = useState(home);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragged = useRef(0);

  const zoomBy = (factor: number, center?: { x: number; y: number }) =>
    setBox((current) => {
      const width = Math.min(home.width * 1.5, Math.max(smallestWidth, current.width * factor));
      const height = (width * home.height) / home.width;
      const cx = center?.x ?? current.x + current.width / 2;
      const cy = center?.y ?? current.y + current.height / 2;
      const keepX = (cx - current.x) / current.width;
      const keepY = (cy - current.y) / current.height;
      return { x: cx - keepX * width, y: cy - keepY * height, width, height };
    });

  const focusOn = (x: number, y: number, width: number) => {
    const height = (width * home.height) / home.width;
    setBox({ x: x - width / 2, y: y - height / 2, width, height });
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    dragged.current = 0;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    dragged.current += Math.hypot(event.clientX - previous.x, event.clientY - previous.y);
    const metersPerPixel = box.width / event.currentTarget.clientWidth;
    if (pointers.current.size === 1) {
      const dx = (event.clientX - previous.x) * metersPerPixel;
      const dy = (event.clientY - previous.y) * metersPerPixel;
      setBox((current) => ({ ...current, x: current.x - dx, y: current.y - dy }));
    } else {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const before = Math.hypot(previous.x - other.x, previous.y - other.y);
        const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
        if (before > 0 && after > 0) zoomBy(before / after);
      }
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
  };

  const onWheel = (event: WheelEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = box.x + ((event.clientX - rect.left) / rect.width) * box.width;
    const y = box.y + ((event.clientY - rect.top) / rect.height) * box.height;
    zoomBy(event.deltaY > 0 ? 1.15 : 1 / 1.15, { x, y });
  };

  return {
    viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`,
    zoomIn: () => zoomBy(1 / 1.4),
    zoomOut: () => zoomBy(1.4),
    reset: () => setBox(home),
    focusOn,
    /** True when the last press was a tap, not the end of a drag or pinch. */
    wasTap: () => dragged.current < 6,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerLeave: onPointerUp,
      onPointerCancel: onPointerUp,
      onWheel,
    },
  };
}
