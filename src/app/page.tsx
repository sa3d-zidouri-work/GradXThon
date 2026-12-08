// The main page: the graduate's journey, plus picking up a shared link, the judge tour and the
// demo-mode screens (?demo), with the tab title in the chosen language.
// Owner: integration.
import { DemoScreens } from "@/components/demo/DemoScreens";
import { JourneyApp } from "@/components/shell/JourneyApp";
import { JudgeTour } from "@/components/moments/JudgeTour";
import { StartFromLink } from "@/components/share/StartFromLink";
import { getJourneyData } from "@/data";
import { PageTitle } from "./PageTitle";

const { meta } = getJourneyData();

export default function HomePage() {
  return (
    <>
      <PageTitle titleKey="app.homePageTitle" values={{ batch: meta.batch }} />
      <StartFromLink />
      <JourneyApp />
      <JudgeTour />
      <DemoScreens />
    </>
  );
}
