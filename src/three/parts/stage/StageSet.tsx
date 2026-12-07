// The ceremony stage set, shaped like the stage on the organizers' CAD seating plan and dressed
// like the Class 55 stage: the deck with its steps, lectern and guest chairs
// (stage-deck-shape), the bent LED wall with three framed screens, mosaic columns and lit end
// towers (led-wall-shape), and the bulb-lined lighting truss
// (stage-truss-shape). The center screen shows the live screen feed, the side screens and
// towers the KFUPM logo files (brand-textures). Faces +x. On the first visit
// the four sub-assemblies glide into place one after another (AssembleIn).
// Detailed 3D landmark parts (features 11, 17). Owner: landmark parts (src/three/parts).
"use client";

import { useEffect, useMemo } from "react";
import type { BufferGeometry, Texture } from "three";
import { AssembleIn } from "../AssembleIn";
import { brandFiles, loadBrandImage, makeLogoScreenTexture } from "./brand-textures";
import { ledWallShape, type WallPanel } from "./led-wall-shape";
import { lecternSpot, stageDeckShape } from "./stage-deck-shape";
import { stageTrussShape } from "./stage-truss-shape";
import { makeMosaicTexture, makeTowerTexture, paintTower } from "./stage-textures";

interface StageSetProps {
  depth: number;
  width: number;
  screenTexture: Texture;
  /** 0 by day, 1 during the ceremony: how strongly the set glows. */
  showLevel: number;
  /** The class title, one word or number per line, for the towers. */
  titleLines: string[];
}

export const trussHeight = 12.6;

export function StageSet({ depth, width, screenTexture, showLevel, titleLines }: StageSetProps) {
  const parts = useMemo(() => {
    const wall = ledWallShape();
    return {
      deck: stageDeckShape(),
      wall,
      // The bulb truss spans the straight center part of the wall.
      truss: stageTrussShape(-depth / 2 + 1.2, trussHeight, width / 2),
    };
  }, [depth, width]);
  const textures = useMemo(
    () => ({
      mosaic: makeMosaicTexture(),
      tower: makeTowerTexture(titleLines),
      logo: makeLogoScreenTexture(),
    }),
    [titleLines],
  );
  useEffect(
    () => () =>
      [parts.deck, parts.wall.pieces, parts.truss].forEach((set) =>
        Object.values<BufferGeometry>(set).forEach((geometry) => geometry.dispose()),
      ),
    [parts],
  );
  useEffect(() => {
    let mark: HTMLImageElement | undefined;
    const repaint = () => paintTower(textures.tower, titleLines, mark);
    loadBrandImage(brandFiles.mark, (image) => {
      mark = image;
      repaint();
    });
    document.fonts?.ready.then(repaint);
    return () => Object.values(textures).forEach((texture) => texture.dispose());
  }, [textures, titleLines]);

  const { deck, wall, truss } = parts;
  const glow = 0.25 + showLevel * 2;
  const tint = screenTint(showLevel);
  const [lecternX, deckTop] = lecternSpot();

  return (
    <group>
      <AssembleIn partKey="stage-deck" from={[0, -6, 0]} delay={0.2}>
        <mesh geometry={deck.deck} castShadow receiveShadow>
          <meshStandardMaterial color="#1b2238" roughness={0.45} />
        </mesh>
        <Glow geometry={deck.lip} color="#3fa0ff" intensity={glow} />
        <mesh geometry={deck.carpet} receiveShadow>
          <meshStandardMaterial color="#0d6b4a" roughness={0.95} />
        </mesh>
        <mesh geometry={deck.lectern} castShadow>
          <meshStandardMaterial color="#e9e3d5" roughness={0.5} />
        </mesh>
        <mesh position={[lecternX + 0.41, deckTop + 0.65, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.03, 8]} />
          <meshStandardMaterial
            color="#d49a2a"
            metalness={0.6}
            roughness={0.3}
            emissive="#d49a2a"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh geometry={deck.chairs} castShadow>
          <meshStandardMaterial color="#f1ece0" roughness={0.6} />
        </mesh>
      </AssembleIn>

      <AssembleIn partKey="stage-wall" from={[-30, 0, 0]} delay={0.6}>
        <mesh geometry={wall.pieces.backing} castShadow>
          <meshStandardMaterial color="#0b0f1a" roughness={0.7} />
        </mesh>
        <Glow geometry={wall.pieces.frame} color="#38e07b" intensity={glow} />
        <Panel panel={wall.center} map={screenTexture} tint={tint} />
        {wall.sides.map((panel) => (
          <Panel key={panel.center.join()} panel={panel} map={textures.logo} tint={tint} />
        ))}
        {wall.columns.map((panel) => (
          <Panel key={panel.center.join()} panel={panel} map={textures.mosaic} tint={tint} />
        ))}
      </AssembleIn>

      <AssembleIn partKey="stage-towers" from={[0, -18, 0]} delay={1.1}>
        <mesh geometry={wall.pieces.cladding} castShadow>
          <meshStandardMaterial
            color="#cfd6e4"
            roughness={0.6}
            emissive="#2f6bff"
            emissiveIntensity={0.1 + showLevel * 0.5}
          />
        </mesh>
        {wall.towers.map((panel) => (
          <Panel key={panel.center.join()} panel={panel} map={textures.tower} tint={tint} />
        ))}
      </AssembleIn>

      <AssembleIn partKey="stage-truss" from={[0, 25, 0]} delay={1.6}>
        <mesh geometry={truss.steel} castShadow>
          <meshStandardMaterial color="#c9ccd6" metalness={0.75} roughness={0.3} />
        </mesh>
        <Glow geometry={truss.bulb} color="#fff1cf" intensity={0.3 + showLevel * 3.5} />
        <mesh geometry={truss.fixture}>
          <meshStandardMaterial color="#1d212b" roughness={0.5} metalness={0.5} />
        </mesh>
      </AssembleIn>
    </group>
  );
}

interface GlowProps {
  geometry: BufferGeometry;
  color: string;
  intensity: number;
}

/** A part that glows in one color (LED lips, frames, bulbs). */
function Glow({ geometry, color, intensity }: GlowProps) {
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={intensity}
        toneMapped={false}
      />
    </mesh>
  );
}

/** A flat lit panel facing +x, then turned with its wall (screens, columns, tower faces). */
function Panel({ panel, map, tint }: { panel: WallPanel; map: Texture; tint: string }) {
  return (
    <mesh position={panel.center} rotation={[0, Math.PI / 2 + panel.turn, 0]}>
      <planeGeometry args={[panel.width, panel.height]} />
      <meshBasicMaterial map={map} toneMapped={false} color={tint} />
    </mesh>
  );
}

/** Screens are dimmed by day and at full brightness during the show. */
function screenTint(level: number): string {
  const channel = Math.round(150 + level * 105)
    .toString(16)
    .padStart(2, "0");
  return `#${channel}${channel}${channel}`;
}
