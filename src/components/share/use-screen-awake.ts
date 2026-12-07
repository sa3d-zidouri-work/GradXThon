// Keeps the phone's screen on while the family follows the ceremony, so the camera alert is
// seen: a web page cannot alert once the screen has slept. Phones that refuse (battery
// saver, older browsers) simply keep their normal behavior.
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
import { useEffect } from "react";

export function useScreenAwake(isOn: boolean): void {
  useEffect(() => {
    if (!isOn || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let isDone = false;

    const hold = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
        if (isDone) void lock.release();
      } catch {
        lock = null; // the phone refused; the page still works
      }
    };
    /** The phone drops the lock when the page is hidden: take it again on return. */
    const holdAgainWhenVisible = () => {
      if (document.visibilityState === "visible") void hold();
    };

    void hold();
    document.addEventListener("visibilitychange", holdAgainWhenVisible);
    return () => {
      isDone = true;
      document.removeEventListener("visibilitychange", holdAgainWhenVisible);
      void lock?.release();
    };
  }, [isOn]);
}
