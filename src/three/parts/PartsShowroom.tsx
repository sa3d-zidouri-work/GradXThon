// The parts showroom (/parts): each detailed landmark part on its own, on a lit turntable at
// ceremony night, with its name and what it is made of, so judges and the team can inspect a
// part before seeing it in the stadium; the seats and the whole stadium show in place. Detailed 3D landmark parts (features 11, 16, 17, 24).
// Owner: landmark parts (src/three/parts).
"use client";

import { useFrame } from "@react-three/fiber";
import Link from "next/link";
import { type ReactNode, useRef } from "react";
import type { Group } from "three";
import { getJourneyData } from "@/data";
import type { DeviceTier } from "@/contracts/scene";
import { useT } from "@/i18n/use-t";
import { useDeviceTier } from "@/three/world/device-tier";
import { Stadium } from "@/three/stadium/Stadium";
import { Surroundings } from "@/three/stadium/Surroundings";
import { useScreenFeed } from "@/three/stadium/use-screen-feed";
import { WorldCanvas } from "@/three/world/WorldCanvas";
import { ceremonyNight } from "@/three/world/world-settings";
import { ShuttleBus } from "./bus/ShuttleBus";
import { FloodlightMast } from "./floodlight/FloodlightMast";
import { GateHouse } from "./gate/GateHouse";
import { type PartId, partsCatalog } from "./parts-catalog";
import { StageSet } from "./stage/StageSet";

function Turntable({ children, spin }: { children: ReactNode; spin: boolean }) {
  const table = useRef<Group>(null);
  useFrame((_, delta) => {
    if (spin && table.current) table.current.rotation.y += delta * 0.15;
  });
  return <group ref={table}>{children}</group>;
}

function StagePart() {
  const data = getJourneyData();
  const t = useT();
  const { width, depth } = data.seating.stage;
  const feed = useScreenFeed({ title: t("three.classCeremony", { batch: data.meta.batch }) }, true);
  return (
    <StageSet
      depth={depth}
      width={width}
      screenTexture={feed}
      showLevel={1}
      titleLines={[...t("three.stageTower").split(" "), String(data.meta.batch)]}
    />
  );
}

function PartModel({ id }: { id: PartId }) {
  const lineColor = getJourneyData().busLines.lines[0]?.color ?? "#e05a9b";
  switch (id) {
    case "stage":
      return <StagePart />;
    case "mast":
      return <FloodlightMast position={[0, 0, 0]} aimAt={[0, 20, 40]} brightness={1} />;
    case "gate":
      return <GateHouse gateNumber={1} bandColor="#f5c542" bandGlow={2.4} nightGlow={1} />;
    case "bus":
      return <ShuttleBus lineColor={lineColor} />;
    case "seats":
    case "stadium":
      return (
        <>
          <Surroundings />
          <Stadium data={getJourneyData()} />
        </>
      );
  }
}

interface PartsShowroomProps {
  partId: string;
  /** Turn the part slowly; off for still pictures. */
  spin: boolean;
  /** A tier asked for in the link (?tier=full), for sample pictures. */
  tierAsked: DeviceTier | null;
}

export function PartsShowroom({ partId, spin, tierAsked }: PartsShowroomProps) {
  const part = partsCatalog.find((candidate) => candidate.id === partId) ?? partsCatalog[0];
  const detectedTier = useDeviceTier();
  const t = useT();
  const tier = tierAsked ?? detectedTier;
  return (
    <main className="relative h-dvh bg-[#0b1020] text-white">
      {tier === "flat" ? null : (
        <WorldCanvas key={part.id} shot={part.shot} tier={tier} lighting={ceremonyNight}>
          {!part.inStadium && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[60, 64]} />
              <meshStandardMaterial color="#2a2f3d" roughness={0.9} />
            </mesh>
          )}
          <Turntable spin={spin && !part.inStadium}>
            <PartModel id={part.id} />
          </Turntable>
        </WorldCanvas>
      )}
      <div className="absolute inset-x-0 top-0 p-4">
        <h1 className="text-2xl font-bold">{t(part.name)}</h1>
        <p className="text-sm opacity-80">{t(part.note)}</p>
      </div>
      <nav className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-2 p-4">
        {partsCatalog.map((option) => (
          <Link
            key={option.id}
            href={`/parts?part=${option.id}`}
            className={`rounded-full px-4 py-2 text-sm ${option.id === part.id ? "bg-[#d49a2a] text-black" : "bg-white/15"}`}
          >
            {t(option.name)}
          </Link>
        ))}
      </nav>
    </main>
  );
}
