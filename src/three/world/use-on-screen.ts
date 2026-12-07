// Whether an element is on screen (or within a margin of it), watched with an
// IntersectionObserver. Station scenes use it to load only when their step comes near, and the
// world canvas uses it to stop drawing while it is scrolled away, which saves battery and
// keeps weak phones smooth. Feature 28 (device tiers). Owner: stream 5 (3D stadium and world).
"use client";

import { useEffect, useState, type RefObject } from "react";

interface OnScreenOptions {
  /** How far outside the screen still counts, as a CSS margin such as "100% 0px". */
  margin?: string;
  /** Stay true after the first time the element comes near. */
  once?: boolean;
}

export function useOnScreen(
  element: RefObject<Element | null>,
  { margin = "0px", once = false }: OnScreenOptions = {},
): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    const target = element.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOnScreen(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [element, margin, once]);

  return isOnScreen;
}
