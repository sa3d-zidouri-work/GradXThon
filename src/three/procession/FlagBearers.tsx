// The flag bearers: one walks a few steps ahead of each section of the line, carrying the
// college flag (men, one per block) or the group flag (women, one per group), as in the
// organizers' line-up charts. They rise at the start of the route and bow out where their
// group leaves it for its exit gate.
// Feature 10. Owner: stream 6 (procession and figures).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { DoubleSide, type Group } from "three";
import { stepMotion } from "@/three/figures/figure-look";
import { GownedFigure } from "@/three/figures/GownedFigure";
import { useProcessionClock } from "./procession-clock";
import { processionLook } from "./procession-look";
import type { ProcessionPlan } from "./procession-plan";

/** Meters over which a bearer grows in at the route start and shrinks out where it leaves. */
const fadeLength = 2;

function Flag({ color }: { color: string }) {
  return (
    <group position={[0.32, 0, 0.1]}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2.6, 6]} />
        <meshStandardMaterial color="#d9d4c3" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.25, -0.42]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.8, 0.55]} />
        <meshStandardMaterial
          color={color}
          side={DoubleSide}
          emissive={color}
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  );
}

export function FlagBearers({ plan }: { plan: ProcessionPlan }) {
  const bearers = useRef<(Group | null)[]>([]);
  const leaders = useMemo(
    () =>
      plan.sections.map((section) =>
        plan.walkers.find((walker) => walker.position === section.firstPosition),
      ),
    [plan],
  );

  useFrame(() => {
    const time = useProcessionClock.getState().time;
    const { route, timeline } = plan;
    leaders.forEach((leader, index) => {
      const bearer = bearers.current[index];
      if (!bearer || !leader) return;
      const along = timeline.routeDistanceAt(leader, time) + processionLook.flagLead;
      const leavesAt = route.stageDistance + leader.exit.routeMeters;
      const size = Math.min(1, along / fadeLength, (leavesAt - along) / fadeLength);
      bearer.visible = size > 0;
      if (!bearer.visible) return;
      const point = route.pointAt(along);
      const { lift, rock } = stepMotion(along, false);
      bearer.position.set(point.x, lift, point.z);
      bearer.rotation.set(0, point.heading, rock);
      bearer.scale.setScalar(size);
    });
  });

  return (
    <group>
      {plan.sections.map((section, index) => (
        <group
          key={section.firstPosition}
          ref={(group) => {
            bearers.current[index] = group;
          }}
          visible={false}
        >
          <GownedFigure color={section.color} variant={section.variant} />
          <Flag color={section.color} />
        </group>
      ))}
    </group>
  );
}
