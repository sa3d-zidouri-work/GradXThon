// The demo row in the judge tour's panel: one button per step of the organizers' pitch order
// that has its own screen or stop (team, start at station 1, the stadium stop, the phone, what
// makes it different), so the presenter can follow the order by hand. Owner: integration (demo).
"use client";

import { useT } from "@/i18n/use-t";
import { useDemoScreen } from "./demo-screens";
import { useStartAtFirstStation } from "./use-start-at-first-station";

const button =
  "rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:border-brand pointer-coarse:min-h-10";

interface DemoShortcutsProps {
  onPick: () => void;
  /** Plays the tour from its stadium stop, for the current graduate. */
  onStadium?: () => void;
}

export function DemoShortcuts({ onPick, onStadium }: DemoShortcutsProps) {
  const t = useT();
  const show = useDemoScreen((state) => state.show);
  const start = useStartAtFirstStation();
  const open = (screen: "team" | "phone" | "unique") => {
    onPick();
    show(screen);
  };

  return (
    <section aria-labelledby="demo-shortcuts" className="flex flex-col gap-2">
      <h3 id="demo-shortcuts" className="text-sm font-bold text-ink-quiet">
        {t("demo.dockLabel")}
      </h3>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => open("team")}>
          {t("demo.dockTeam")}
        </button>
        {start.name && (
          <button
            type="button"
            className={button}
            onClick={() => {
              onPick();
              start.enter();
            }}
          >
            {t("demo.startAsGraduate", { name: start.name })}
          </button>
        )}
        {onStadium && (
          <button type="button" className={button} onClick={onStadium}>
            {t("demo.dockStadium")}
          </button>
        )}
        <button type="button" className={button} onClick={() => open("phone")}>
          {t("demo.dockPhone")}
        </button>
        <button type="button" className={button} onClick={() => open("unique")}>
          {t("demo.dockUnique")}
        </button>
      </div>
    </section>
  );
}
