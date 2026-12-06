// Firework shells that rise from the bottom and burst into glowing sparks in the college
// colors and gold, on the same beats as the sound. Feature 19 (cap toss and fireworks).
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color } from "three";
import { fireworkLaunchTimes, SHELL_RISE_SECONDS, SPARK_LIFE_SECONDS } from "../celebration-plan";
import { makeGlowTexture } from "./glow-texture";
import { between, pickOne, seededRandom } from "./random";

const SPARKS_PER_SHELL = 110;
const SPARK_GRAVITY = 4;
const SPARK_DRAG = 1.6;

interface FireworksProps {
  shells: number;
  seed: number;
  colors: string[];
}

interface Shell {
  launchAt: number;
  launchFrom: [number, number];
  burstAt: [number, number, number];
  color: Color;
  /** One direction and speed per spark. */
  sparks: [number, number, number][];
}

function planShells(count: number, seed: number, width: number, height: number, colors: string[]) {
  const random = seededRandom(seed);
  return fireworkLaunchTimes(count).map((launchAt): Shell => {
    const burstX = between(random, -width * 0.38, width * 0.38);
    return {
      launchAt,
      launchFrom: [burstX + between(random, -2, 2), -height / 2 - 1],
      burstAt: [burstX, between(random, height * 0.08, height * 0.36), between(random, -8, 0)],
      color: new Color(pickOne(random, colors)),
      sparks: Array.from({ length: SPARKS_PER_SHELL }, () => {
        const angle = between(random, 0, Math.PI * 2);
        const lift = between(random, -1, 1);
        const speed = between(random, 7, 10);
        const flat = Math.sqrt(1 - lift * lift);
        return [Math.cos(angle) * flat * speed, lift * speed, Math.sin(angle) * flat * speed];
      }),
    };
  });
}

export function Fireworks({ shells: shellCount, seed, colors }: FireworksProps) {
  const { viewport } = useThree();
  const shells = useMemo(
    () => planShells(shellCount, seed, viewport.width, viewport.height, colors),
    [shellCount, seed, viewport.width, viewport.height, colors],
  );
  const pointCount = shellCount * (SPARKS_PER_SHELL + 1);
  const geometry = useMemo(() => {
    const points = new BufferGeometry();
    points.setAttribute("position", new BufferAttribute(new Float32Array(pointCount * 3), 3));
    // Color with alpha: a faded spark must turn see-through, not black, over the page.
    points.setAttribute("color", new BufferAttribute(new Float32Array(pointCount * 4), 4));
    return points;
  }, [pointCount]);
  const glow = useMemo(() => makeGlowTexture(), []);
  const elapsed = useRef(0);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => glow.dispose(), [glow]);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, 0.05);
    const positions = geometry.getAttribute("position") as BufferAttribute;
    const colors = geometry.getAttribute("color") as BufferAttribute;
    shells.forEach((shell, shellIndex) => {
      const first = shellIndex * (SPARKS_PER_SHELL + 1);
      const sinceLaunch = elapsed.current - shell.launchAt;
      const sinceBurst = sinceLaunch - SHELL_RISE_SECONDS;
      // The rising shell: one bright point until it bursts.
      const rising = sinceLaunch > 0 && sinceBurst < 0;
      const climb = Math.min(1, Math.max(0, sinceLaunch / SHELL_RISE_SECONDS));
      const eased = 1 - (1 - climb) * (1 - climb);
      positions.setXYZ(
        first,
        shell.launchFrom[0] + (shell.burstAt[0] - shell.launchFrom[0]) * eased,
        shell.launchFrom[1] + (shell.burstAt[1] - shell.launchFrom[1]) * eased,
        shell.burstAt[2],
      );
      colors.setXYZW(first, 1, 0.85, 0.6, rising ? 1 : 0);
      // The sparks: fly out, slow down in the air, sink, and fade.
      const time = Math.max(0, sinceBurst);
      const travel = (1 - Math.exp(-SPARK_DRAG * time)) / SPARK_DRAG;
      const fade = sinceBurst < 0 ? 0 : Math.max(0, 1 - time / SPARK_LIFE_SECONDS) ** 1.6;
      shell.sparks.forEach(([vx, vy, vz], sparkIndex) => {
        const point = first + 1 + sparkIndex;
        positions.setXYZ(
          point,
          shell.burstAt[0] + vx * travel,
          shell.burstAt[1] + vy * travel - 0.5 * SPARK_GRAVITY * time * time,
          shell.burstAt[2] + vz * travel,
        );
        const twinkle = fade * (0.75 + 0.25 * Math.sin(time * 30 + sparkIndex));
        colors.setXYZW(point, shell.color.r, shell.color.g, shell.color.b, twinkle);
      });
    });
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={glow}
        size={0.7}
        vertexColors
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
