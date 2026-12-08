// The simple system diagram on the closing screen: data files, the adapter, the journey engine
// and the screens, in reading order (down on phones, across on wide screens), each with the
// folder it lives in. Organizers' pitch order, step 6 (how it is built). Owner: integration (demo).
"use client";

import { Fragment } from "react";
import { ArrowEndIcon, ChevronDownIcon } from "@/components/shell/icons";
import { useJourneyData } from "@/i18n/use-journey-data";
import { useT } from "@/i18n/use-t";
import type { MessageKey } from "@/i18n/messages";

interface DiagramBox {
  folder: string;
  title: MessageKey;
  text: MessageKey;
}

const boxes: DiagramBox[] = [
  { folder: "data/*.json", title: "demo.builtDataTitle", text: "demo.builtDataText" },
  { folder: "src/data", title: "demo.builtAdapterTitle", text: "demo.builtAdapterText" },
  { folder: "src/engine", title: "demo.builtEngineTitle", text: "demo.builtEngineText" },
  {
    folder: "src/components · src/three",
    title: "demo.builtScreensTitle",
    text: "demo.builtScreensText",
  },
];

export function BuiltDiagram() {
  const t = useT();
  const graduateCount = useJourneyData().graduates.length;

  return (
    <section aria-labelledby="demo-built" className="flex flex-col gap-4">
      <h3 id="demo-built" className="text-2xl font-bold">
        {t("demo.builtTitle")}
      </h3>
      <ol className="flex flex-col items-stretch gap-2 lg:flex-row">
        {boxes.map((box, index) => (
          <Fragment key={box.folder}>
            {index > 0 && (
              <li aria-hidden className="flex items-center justify-center text-brand">
                <ChevronDownIcon className="size-6 lg:hidden" />
                <ArrowEndIcon className="hidden size-6 lg:block" />
              </li>
            )}
            <li className="flex flex-1 flex-col gap-1 rounded-2xl border border-line bg-card p-4">
              <span dir="ltr" className="self-start font-mono text-xs text-brand">
                {box.folder}
              </span>
              <span className="font-bold">{t(box.title)}</span>
              <span className="text-sm text-ink-quiet">
                {t(box.text, { count: graduateCount })}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
      <p className="font-medium text-brand">{t("demo.builtFooter")}</p>
    </section>
  );
}
