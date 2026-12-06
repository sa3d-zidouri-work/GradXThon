// One station card: what to do now, what to bring, the next appointment, one clear action,
// plus the station's own panels and 3D scene from the slot registry.
// Requirement: each station shows do now, bring, next appointment. Feature 4.
// Owner: stream 3 (app shell and cards).
"use client";

import type { Graduate, Profile } from "@/contracts/domain";
import type { StationView } from "@/contracts/engine";
import { formatInZone } from "@/lib/time-zone";
import { getStationExtras } from "@/registry/station-extras";
import { CardObject } from "@/three/objects/CardObject";
import { useDeviceTier } from "@/three/world/device-tier";
import { detailLabels } from "./detail-labels";

interface StationCardProps {
  station: StationView;
  profile: Profile;
  graduate: Graduate | null;
  now: number;
  timeZone: string;
}

export function StationCard({ station, profile, graduate, now, timeZone }: StationCardProps) {
  const tier = useDeviceTier();
  const { panels, scene: Scene } = getStationExtras(station.id);
  const action = station.links[0];

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line bg-night-raised p-4">
      <CardObject stationId={station.id} />
      <header>
        <p className="text-sm text-text-quiet">
          المحطة {station.order} · {station.phase}
        </p>
        <h2 className="text-xl font-bold">{station.title}</h2>
        <p className="text-text-quiet">{station.question}</p>
      </header>
      <p>{station.summary}</p>

      <section>
        <h3 className="font-bold">ما عليك الآن</h3>
        <ol className="list-decimal ps-5">
          {station.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      {station.details && (
        <dl className="grid gap-1">
          {Object.entries(station.details).map(([key, value]) => (
            <div key={key}>
              <dt className="text-sm text-text-quiet">{detailLabels[key] ?? key}</dt>
              <dd>{Array.isArray(value) ? value.join("، ") : value}</dd>
            </div>
          ))}
        </dl>
      )}

      {station.bring.length > 0 && (
        <section>
          <h3 className="font-bold">أحضر معك</h3>
          <ul className="list-disc ps-5">
            {station.bring.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {station.rules.length > 0 && (
        <ul className="list-disc ps-5 text-sm">
          {station.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}

      {station.nextDeadline && (
        <p>
          <span className="font-bold">{station.nextDeadline.label}: </span>
          {formatInZone(station.nextDeadline.at, timeZone, {
            dateStyle: "full",
            timeStyle: "short",
          })}
        </p>
      )}

      {panels.map((Panel, index) => (
        <Panel key={index} station={station} profile={profile} graduate={graduate} now={now} />
      ))}

      {Scene && (
        <div className="h-80 overflow-hidden rounded-lg border border-line">
          <Scene station={station} profile={profile} graduate={graduate} tier={tier} now={now} />
        </div>
      )}

      {action && (
        <a className="self-start rounded bg-gold px-4 py-2 font-bold text-night" href={action.url}>
          {action.label}
        </a>
      )}
      {station.note && <p className="text-sm text-text-quiet">{station.note}</p>}
    </article>
  );
}
