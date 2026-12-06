// True the first time a key shows up during this visit, false when it comes back, so a
// station does not celebrate again each time the graduate taps back to it.
// Feature 8 (celebration per station). Owner: stream 4 (moments, sharing and offline).
import { useEffect, useState } from "react";

const seenThisVisit = new Set<string>();

export function useFirstTime(key: string): boolean {
  const [answer, setAnswer] = useState({ key, isFirst: !seenThisVisit.has(key) });
  useEffect(() => {
    seenThisVisit.add(key);
  }, [key]);
  if (answer.key === key) return answer.isFirst;
  // The key changed: work out the new answer now, during this render.
  const isFirst = !seenThisVisit.has(key);
  setAnswer({ key, isFirst });
  return isFirst;
}
