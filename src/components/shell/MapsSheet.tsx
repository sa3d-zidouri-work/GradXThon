// "الخرائط": every map and 3D view in the journey in one list, in the order the graduate
// meets them on the day (parking, bus, gate, seat, procession, exit). Each opens its station
// on its map step. Requirement: stadium and route maps; features 9, 16 and 20.
// Owner: stream 3 (app shell and cards).
"use client";

import { sectionAnchor } from "@/components/cards/station-sections";
import type { StationView } from "@/contracts/engine";
import { stationsWithMaps } from "@/registry/station-extras";
import { useJourneyStore } from "@/state/journey-store";
import { ArrowEndIcon, MapIcon } from "./icons";
import { Sheet } from "./Sheet";

export function MapsSheet({ stations }: { stations: StationView[] }) {
  const openSheet = useJourneyStore((state) => state.openSheet);
  const selectStation = useJourneyStore((state) => state.selectStation);
  const maps = stationsWithMaps(stations.map((station) => station.id));
  const orderOf = (id: string) => stations.find((station) => station.id === id)?.order;
  const titleOf = (id: string) => stations.find((station) => station.id === id)?.title;

  function open(stationId: string) {
    openSheet(null);
    selectStation(stationId);
    requestAnimationFrame(() =>
      document
        .getElementById(sectionAnchor(stationId, "see"))
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <Sheet title="الخرائط" onClose={() => openSheet(null)}>
      <p className="mb-4 text-sm text-ink-quiet">
        كل خرائط يومك بالترتيب الذي ستمر به: من موقف سيارتك حتى خروجك بعد الحفل.
      </p>
      <ol className="flex flex-col gap-2">
        {maps.map((map) => (
          <li key={map.id}>
            <button
              type="button"
              onClick={() => open(map.id)}
              className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-4 text-start transition-colors hover:border-brand"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <MapIcon className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{map.title}</span>
                <span className="text-sm text-ink-quiet">
                  المحطة {orderOf(map.id)} · {titleOf(map.id)}
                </span>
              </span>
              <ArrowEndIcon className="size-5 shrink-0 text-brand" />
            </button>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}
