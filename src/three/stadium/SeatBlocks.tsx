// The graduates' chairs on the field, every block from data/seating-layout.json, colored by
// college. The graduate's own college glows and pulses, a tap on any chair reports it, and
// when asked, the mouse over a chair reports its seat (to outline its block).
// Features 11 and 12. Owner: stream 5 (3D stadium and world).
"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, type InstancedMesh, type MeshStandardMaterial, Object3D } from "three";
import type { College } from "@/contracts/domain";
import { useWorldSettings } from "@/three/world/world-settings";
import { makeChairGeometry } from "./chair-geometry";
import { allSeats, type SeatBlock, type SeatSpot } from "./seat-layout";

interface SeatBlocksProps {
  blocks: SeatBlock[];
  colleges: College[];
  highlightCollegeCode?: string;
  onSeatTap?: (seat: SeatSpot) => void;
  /** The seat under the mouse and where the pointer is on the canvas, or null when it leaves. */
  onSeatHover?: SeatHover;
}

type SeatHover = (seat: SeatSpot | null, pointer: { x: number; y: number }) => void;

export function SeatBlocks(props: SeatBlocksProps) {
  const { blocks, colleges, highlightCollegeCode, onSeatTap, onSeatHover } = props;
  const isFull = useWorldSettings().tier === "full";
  const geometry = useMemo(() => makeChairGeometry(isFull), [isFull]);
  const seats = useMemo(() => allSeats(blocks), [blocks]);
  const { glowing, plain } = useMemo(
    () => ({
      glowing: seats.filter((seat) => seat.collegeCode === highlightCollegeCode),
      plain: seats.filter((seat) => seat.collegeCode !== highlightCollegeCode),
    }),
    [seats, highlightCollegeCode],
  );
  const glowColor = colleges.find((college) => college.code === highlightCollegeCode)?.color;
  const glowMaterial = useRef<MeshStandardMaterial>(null);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!glowMaterial.current) return;
    glowMaterial.current.emissiveIntensity = 0.9 + Math.sin(clock.getElapsedTime() * 2.4) * 0.45;
  });

  const colorOf = useMemo(() => {
    const colors = new Map(colleges.map((college) => [college.code, college.color]));
    return (code: string) => colors.get(code) ?? "#8a8f9c";
  }, [colleges]);

  return (
    <group>
      <ChairInstances
        seats={plain}
        geometry={geometry}
        colorOf={colorOf}
        {...{ onSeatTap, onSeatHover }}
      >
        <meshStandardMaterial roughness={0.7} />
      </ChairInstances>
      {glowing.length > 0 && (
        <ChairInstances
          seats={glowing}
          geometry={geometry}
          colorOf={colorOf}
          {...{ onSeatTap, onSeatHover }}
        >
          <meshStandardMaterial ref={glowMaterial} roughness={0.5} emissive={glowColor} />
        </ChairInstances>
      )}
    </group>
  );
}

interface ChairInstancesProps {
  seats: SeatSpot[];
  geometry: ReturnType<typeof makeChairGeometry>;
  colorOf: (collegeCode: string) => string;
  onSeatTap?: (seat: SeatSpot) => void;
  onSeatHover?: SeatHover;
  children: ReactNode;
}

function ChairInstances(props: ChairInstancesProps) {
  const { seats, geometry, colorOf, onSeatTap, onSeatHover, children } = props;
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const placer = new Object3D();
    const color = new Color();
    seats.forEach((seat, index) => {
      placer.position.set(seat.x, 0, seat.z);
      placer.updateMatrix();
      mesh.current?.setMatrixAt(index, placer.matrix);
      mesh.current?.setColorAt(index, color.set(colorOf(seat.collegeCode)));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [seats, colorOf]);

  const handleTap = (event: ThreeEvent<MouseEvent>) => {
    if (!onSeatTap || event.instanceId === undefined || event.delta > 6) return;
    event.stopPropagation();
    onSeatTap(seats[event.instanceId]);
  };

  const handleHover = (event: ThreeEvent<PointerEvent>) => {
    // No hover while a button is held: a drag turns the camera and should not redraw labels.
    const isDragging = event.nativeEvent.buttons !== 0;
    if (event.nativeEvent.pointerType !== "mouse" || isDragging || event.instanceId === undefined)
      return;
    event.stopPropagation();
    onSeatHover?.(seats[event.instanceId], canvasShare(event));
  };
  const handleLeave = (event: ThreeEvent<PointerEvent>) => onSeatHover?.(null, canvasShare(event));

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, seats.length]}
      castShadow
      onClick={handleTap}
      onPointerMove={onSeatHover && handleHover}
      onPointerOut={onSeatHover && handleLeave}
    >
      {children}
    </instancedMesh>
  );
}

/** The pointer as a share of the canvas (0 to 1 across and down), from three's -1 to 1. */
function canvasShare({ pointer }: ThreeEvent<PointerEvent>) {
  return { x: (pointer.x + 1) / 2, y: (1 - pointer.y) / 2 };
}
