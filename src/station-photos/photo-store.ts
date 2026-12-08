// Keeps the graduate's station snapshots on the device (the browser's IndexedDB), one per
// station. Nothing here talks to a server. Station snapshots feature.
// Owner: stream 4 (moments, sharing and offline).
import type { MySnapshot } from "./types";

const databaseName = "gradxthon-station-snapshots";
const storeName = "snapshots";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(storeName, { keyPath: "stationId" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Runs one request in its own transaction and closes the database after. */
async function run<Result>(
  mode: IDBTransactionMode,
  makeRequest: (store: IDBObjectStore) => IDBRequest<Result>,
): Promise<Result> {
  const database = await openDatabase();
  try {
    return await new Promise<Result>((resolve, reject) => {
      const request = makeRequest(database.transaction(storeName, mode).objectStore(storeName));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}

export function readSnapshots(): Promise<MySnapshot[]> {
  return run("readonly", (store) => store.getAll() as IDBRequest<MySnapshot[]>);
}

export async function writeSnapshot(snapshot: MySnapshot): Promise<void> {
  await run("readwrite", (store) => store.put(snapshot));
}

export async function deleteSnapshot(stationId: string): Promise<void> {
  await run("readwrite", (store) => store.delete(stationId));
}
