// The parts showroom: each detailed 3D landmark part on its own (/parts?part=stage|mast|gate|
// bus|seats|stadium). Owner: integration; the showroom itself belongs to the landmark parts folder.
import type { Metadata } from "next";
import type { DeviceTier } from "@/contracts/scene";
import { PartsShowroom } from "@/three/parts/PartsShowroom";

export const metadata: Metadata = { title: "رحلة الخريج | قطع المجسم" };

const tiers: DeviceTier[] = ["full", "lite"];

export default async function PartsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { part, tier, still } = await searchParams;
  const tierAsked = tiers.find((option) => option === tier) ?? null;
  return (
    <PartsShowroom
      partId={String(part ?? "stage")}
      spin={still === undefined}
      tierAsked={tierAsked}
    />
  );
}
