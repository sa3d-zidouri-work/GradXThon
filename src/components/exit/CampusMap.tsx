// The flat campus map for devices without WebGL: the same lots, bus lines, buildings, safe
// walking paths and pins as the 3D campus, north up, zoomed to the station's place. Like
// the 3D tags, a lot that one of your stops already names gets no second tag. Its words are in
// Arabic or English. Features 16, 18, 21, 22, 24 (and 28 tiers).
// Owner: stream 7 (campus, buses and exit).
"use client";

import type { GroundPoint } from "@/contracts/data-files";
import type { JourneyData } from "@/contracts/domain";
import { useT } from "@/i18n/use-t";
import { lotsNamedByYourStops } from "@/three/campus/campus-labels";
import type { CampusView } from "@/three/campus/campus-view";
import { lotColorOf, lotColorsByLine } from "@/three/campus/lot-colors";
import { boxAround, northUpProjection, toSvgPoints } from "./map-projection";

const smallestMapSide = 280;

interface CampusMapProps {
  data: JourneyData;
  view: CampusView;
}

export function CampusMap({ data, view }: CampusMapProps) {
  const t = useT();
  const project = northUpProjection(data.campus.frameBearingDeg);
  const points = (path: GroundPoint[]) => toSvgPoints(path, project);
  const box = boxAround(view.mapFocus.map(project), smallestMapSide);
  const textSize = box.width / 26;
  const namedByStop = lotsNamedByYourStops(data, view);
  const lotColors = lotColorsByLine(data);
  const { length, width } = data.seating.field;
  const field: GroundPoint[] = [
    [-length / 2, -width / 2],
    [length / 2, -width / 2],
    [length / 2, width / 2],
    [-length / 2, width / 2],
  ];
  const label = (at: GroundPoint, text: string, isYours = false) => {
    const [x, y] = project(at);
    return (
      <text
        x={x}
        y={y}
        fontSize={textSize}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={isYours ? "#f5c542" : "#f3f1ea"}
        stroke="#0b1020"
        strokeWidth={textSize / 5}
        paintOrder="stroke"
        fontWeight="bold"
      >
        {text}
      </text>
    );
  };

  return (
    <svg
      role="img"
      aria-label={t("exit.campusMap")}
      viewBox={`${box.minX} ${box.minY} ${box.width} ${box.height}`}
      className="h-full w-full bg-[#1d2333]"
    >
      {data.campus.roads.map((road) => (
        <polyline
          key={road.id}
          points={points(road.path)}
          fill="none"
          stroke="#3b404c"
          strokeWidth={road.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {data.campus.buildings.map((building) => (
        <polygon
          key={building.id}
          points={points(building.footprint)}
          fill="#efe9dc"
          opacity={0.85}
        />
      ))}
      <polygon points={points(field)} fill="#2f7d3b" />
      {data.parking.lots
        .filter((lot) => lot.polygon.length >= 3)
        .filter((lot) => lot.id === view.yourLotId || !namedByStop.has(lot.id))
        .map((lot) => (
          <polygon
            key={lot.id}
            points={points(lot.polygon)}
            fill={lot.id === view.yourLotId ? "#f5c542" : lotColorOf(lotColors, lot.id)}
            fillOpacity={lot.id === view.yourLotId ? 1 : 0.7}
            stroke={lot.id === view.yourLotId ? "#f5c542" : "#e8e4da"}
            strokeWidth={lot.id === view.yourLotId ? 4 : 1}
          />
        ))}
      {data.busLines.lines.map((line) => (
        <g key={line.id} opacity={view.yourLineId && line.id !== view.yourLineId ? 0.35 : 1}>
          <polyline
            points={points(line.path)}
            fill="none"
            stroke={line.color}
            strokeWidth={line.id === view.yourLineId ? 7 : 4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {line.stops.map((stop) => {
            const [x, y] = project(stop.position);
            return (
              <circle
                key={stop.id}
                cx={x}
                cy={y}
                r={5}
                fill={line.color}
                stroke="#f3f1ea"
                strokeWidth={1.5}
              />
            );
          })}
        </g>
      ))}
      {view.walkPaths.map((path, index) => (
        <polyline
          key={index}
          points={points(path)}
          fill="none"
          stroke="#7cf29a"
          strokeWidth={4}
          strokeDasharray="10 6"
          strokeLinecap="round"
        />
      ))}
      {view.pins.map((pin) => {
        const [x, y] = project(pin.at);
        return (
          <g key={pin.name}>
            <circle cx={x} cy={y} r={7} fill="#f5c542" stroke="#0b1020" strokeWidth={2} />
            {label([pin.at[0], pin.at[1] - 16], pin.name, true)}
          </g>
        );
      })}
      {data.parking.lots
        .filter((lot) => lot.polygon.length >= 3)
        .filter((lot) => lot.id === view.yourLotId || !namedByStop.has(lot.id))
        .map((lot) => (
          <g key={lot.id}>
            {label(centerOfOutline(lot.polygon), lot.id, lot.id === view.yourLotId)}
          </g>
        ))}
      {data.busLines.lines
        .filter((line) => line.id === view.yourLineId)
        .flatMap((line) => line.stops)
        .map((stop) => (
          <g key={stop.id}>{label([stop.position[0], stop.position[1] - 14], stop.name, true)}</g>
        ))}
      <text
        x={box.minX + box.width - textSize}
        y={box.minY + textSize * 1.5}
        direction="ltr"
        textAnchor="end"
        fontSize={textSize}
        fill="#aab1c8"
      >
        {t("exit.north")}
      </text>
    </svg>
  );
}

function centerOfOutline(outline: GroundPoint[]): GroundPoint {
  const sum = outline.reduce((total, [x, z]) => [total[0] + x, total[1] + z], [0, 0]);
  return [sum[0] / outline.length, sum[1] / outline.length];
}
