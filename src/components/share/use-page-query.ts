// The page's query string, read in the browser only (null while the server renders), so the
// family page can stay a static page. Feature 25. Owner: stream 4 (moments, sharing and
// offline).
import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

export function usePageQuery(): string | null {
  return useSyncExternalStore(
    neverChanges,
    () => window.location.search,
    () => null,
  );
}
