// The labeled bar that replaces the floating corner buttons: my journey, maps, for my family,
// and ask. A bottom bar on phones and tablets, a row under the header on wide screens.
// Features 25 (family), 31 (helper) and 5 (back to the journey).
// Owner: stream 3 (app shell and cards).
"use client";

import type { ComponentType, SVGProps } from "react";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/use-t";
import { useJourneyStore, type JourneySheet } from "@/state/journey-store";
import { ChatIcon, FamilyIcon, MapIcon, RouteIcon } from "./icons";

interface NavItem {
  label: MessageKey;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  sheet: JourneySheet | null;
}

const items: NavItem[] = [
  { label: "shell.navJourney", Icon: RouteIcon, sheet: null },
  { label: "shell.navMaps", Icon: MapIcon, sheet: "maps" },
  { label: "shell.navFamily", Icon: FamilyIcon, sheet: "family" },
  { label: "shell.navAsk", Icon: ChatIcon, sheet: "helper" },
];

export function AppNav() {
  const sheet = useJourneyStore((state) => state.sheet);
  const stationOpen = useJourneyStore((state) => state.stationOpen);
  const openSheet = useJourneyStore((state) => state.openSheet);
  const closeStation = useJourneyStore((state) => state.closeStation);
  const t = useT();

  function choose(item: NavItem) {
    openSheet(item.sheet);
    if (item.sheet === null) {
      closeStation();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const isCurrent = (item: NavItem) =>
    item.sheet === null ? sheet === null && !stationOpen : sheet === item.sheet;

  return (
    <nav
      aria-label={t("shell.mainMenu")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:static lg:rounded-2xl lg:border lg:pb-0"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4 lg:max-w-none">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={() => choose(item)}
              aria-current={isCurrent(item) ? "page" : undefined}
              className="flex h-16 w-full flex-col items-center justify-center gap-1 text-xs text-ink-quiet transition-colors hover:text-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand lg:h-12 lg:flex-row lg:gap-2 lg:text-sm"
            >
              <item.Icon className="size-6 lg:size-5" />
              {t(item.label)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
