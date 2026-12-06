// Tells whether an element is on screen, so a 3D object only animates while someone can see
// it and the phone's battery is spared. Feature 40. Owner: stream 8 (chapters and card objects).
import { useEffect, useState } from "react";

/** Pass the element from a callback ref (useState's setter), so a late mount is noticed. */
export function useOnScreen(element: Element | null): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return isOnScreen;
}
