// The parts showroom: each detailed 3D landmark part on its own (/parts?part=stage|mast|gate|
// bus|seats|stadium), titled in Arabic and English. Owner: integration; the showroom itself
// belongs to the landmark parts folder.
import type { Metadata } from "next";
import type { DeviceTier } from "@/contracts/scene";
import { defaultLanguage } from "@/i18n/language";
import { translate } from "@/i18n/translate";
import { PartsShowroom } from "@/three/parts/PartsShowroom";
import { PageTitle } from "../PageTitle";

export const metadata: Metadata = { title: translate(defaultLanguage, "app.partsPageTitle") };

const tiers: DeviceTier[] = ["full", "lite"];

export default async function PartsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { part, tier, still } = await searchParams;
  const tierAsked = tiers.find((option) => option === tier) ?? null;
  return (
    <>
      <PageTitle titleKey="app.partsPageTitle" />
      <PartsShowroom
        partId={String(part ?? "stage")}
        spin={still === undefined}
        tierAsked={tierAsked}
      />
    </>
  );
}
