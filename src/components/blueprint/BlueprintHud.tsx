// The readouts over the blueprint, in the spirit of a survey drawing: which station this is,
// the ground coordinates under the camera, a north arrow and a scale bar. The camera updates
// the live parts straight in the DOM each frame (updateHud), so React does not re-render.
// Feature 28 (layout and motion). Owner: stream 3 (app shell and cards).
"use client";

import type { Ref } from "react";
import type { CampusFile } from "@/contracts/data-files";
import type { Language } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { useT } from "@/i18n/use-t";
import { scaleBarMeters, type BlueprintCamera } from "./blueprint-camera";

const metersPerDegree = 111_320;
/** The scale bar aims for about this many screen pixels. */
const barTargetPx = 72;

/** Latitude and longitude under the camera, from the campus frame's origin and bearing. */
export function groundToLatLong(x: number, y: number, campus: CampusFile): [number, number] {
  const bearing = ((campus.frameBearingDeg ?? 0) * Math.PI) / 180;
  const east = x * Math.cos(bearing) + y * Math.sin(bearing);
  const north = x * Math.sin(bearing) - y * Math.cos(bearing);
  const { latitude, longitude } = campus.origin ?? { latitude: 0, longitude: 0 };
  return [
    latitude + north / metersPerDegree,
    longitude + east / (metersPerDegree * Math.cos((latitude * Math.PI) / 180)),
  ];
}

export function updateHud(
  hud: HTMLElement,
  camera: BlueprintCamera,
  scale: number,
  campus: CampusFile,
  language: Language,
) {
  const [lat, long] = groundToLatLong(camera.x, camera.y, campus);
  const coords = hud.querySelector<HTMLElement>("[data-hud=coords]");
  if (coords && campus.origin) coords.textContent = `${lat.toFixed(4)}°N  ${long.toFixed(4)}°E`;
  const meters = scaleBarMeters(barTargetPx / scale);
  const bar = hud.querySelector<HTMLElement>("[data-hud=bar]");
  if (bar) bar.style.width = `${Math.round(meters * scale)}px`;
  const barLabel = hud.querySelector<HTMLElement>("[data-hud=bar-label]");
  if (barLabel) {
    barLabel.textContent =
      meters >= 1000
        ? translate(language, "blueprint.kilometers", { value: meters / 1000 })
        : translate(language, "blueprint.meters", { value: meters });
  }
  const north = hud.querySelector<HTMLElement>("[data-hud=north]");
  if (north) north.style.transform = `rotate(${(campus.frameBearingDeg ?? 0) + camera.spin}deg)`;
}

interface BlueprintHudProps {
  ref: Ref<HTMLDivElement>;
  order: number;
  total: number;
  phase: string;
  estimate: boolean;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function BlueprintHud({ ref, order, total, phase, estimate }: BlueprintHudProps) {
  const t = useT();
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-2 rounded-full bg-card/85 px-3 py-1.5 text-xs text-ink-quiet shadow-sm backdrop-blur">
          <span className="size-2 animate-beacon rounded-full bg-gold shadow-[0_0_10px] shadow-gold" />
          <b className="font-mono tracking-wider text-ink" dir="ltr">
            {pad(order)} / {pad(total)}
          </b>
          <span>{phase}</span>
        </p>
        <p
          data-hud="coords"
          dir="ltr"
          className="rounded-full bg-card/70 px-2.5 py-1 font-mono text-[10px] tracking-wider text-ink-quiet backdrop-blur max-sm:hidden"
        />
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-end gap-3 rounded-xl bg-card/80 px-3 py-2 backdrop-blur">
          <span
            data-hud="north"
            className="grid size-6 place-items-center text-brand"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="size-6">
              <path d="M12 2l5 14-5-3-5 3z" className="fill-brand" />
              <text
                x="12"
                y="23"
                textAnchor="middle"
                className="fill-brand font-mono text-[7px] font-bold"
              >
                N
              </text>
            </svg>
          </span>
          <span className="flex flex-col items-start gap-1" dir="ltr">
            <span data-hud="bar-label" className="font-mono text-[10px] font-semibold text-brand" />
            <span
              data-hud="bar"
              className="h-1.5 border-x-2 border-b-2 border-brand transition-[width]"
            />
          </span>
        </div>
        {estimate && (
          <p className="rounded-full bg-card/80 px-2.5 py-1 text-xs text-ink-quiet backdrop-blur">
            {t("blueprint.estimatePlan")}
          </p>
        )}
      </div>
    </div>
  );
}
