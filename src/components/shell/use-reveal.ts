// Starts the reveal of a freshly shown page: the container carries data-reveal, and one frame
// after it is on screen it gets data-shown, so each [data-r] piece inside rises out of a soft
// blur in turn (see globals.css). Feature 28 (motion). Owner: stream 3 (app shell and cards).
import { useEffect, useRef } from "react";

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => ref.current?.setAttribute("data-shown", ""));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);
  return ref;
}
