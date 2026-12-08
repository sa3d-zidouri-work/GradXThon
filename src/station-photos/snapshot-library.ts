// The graduate's snapshots in memory, loaded once from the device store and kept in step with
// it (changes show at once and are saved right after), so the station card, the album and the
// wall all show the same pictures at once. Screens subscribe to it (React's
// useSyncExternalStore). Links to photos that were replaced or removed are freed.
// Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
import { deleteSnapshot, readSnapshots, writeSnapshot } from "./photo-store";
import type { MySnapshot } from "./types";

let snapshots: MySnapshot[] = [];
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const pictureUrls = new WeakMap<Blob, string>();

function publish(next: MySnapshot[]) {
  const kept = new Set(next.map((snapshot) => snapshot.photo));
  for (const { photo } of snapshots) {
    const url = photo && !kept.has(photo) ? pictureUrls.get(photo) : undefined;
    if (photo && url) {
      URL.revokeObjectURL(url);
      pictureUrls.delete(photo);
    }
  }
  snapshots = next;
  for (const listener of listeners) listener();
}

export function subscribeToSnapshots(listener: () => void): () => void {
  listeners.add(listener);
  loading ??= readSnapshots()
    .then(publish)
    .catch(() => publish([])); // private browsing without storage: start empty
  return () => listeners.delete(listener);
}

export function currentSnapshots(): MySnapshot[] {
  return snapshots;
}

/** Shows the change on every screen at once, then keeps it on the device. */
export async function saveSnapshot(snapshot: MySnapshot): Promise<void> {
  publish([...snapshots.filter((kept) => kept.stationId !== snapshot.stationId), snapshot]);
  await writeSnapshot(snapshot);
}

export async function removeSnapshot(stationId: string): Promise<void> {
  publish(snapshots.filter((kept) => kept.stationId !== stationId));
  await deleteSnapshot(stationId);
}

/** A link the page can show the photo from, made once per photo. */
export function pictureUrl(photo: Blob): string {
  let url = pictureUrls.get(photo);
  if (!url) {
    url = URL.createObjectURL(photo);
    pictureUrls.set(photo, url);
  }
  return url;
}
